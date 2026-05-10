-- ============================================================
-- E-QRAS Supabase Functions
-- Run these in Supabase SQL Editor
-- ============================================================


-- ------------------------------------------------------------
-- 1. insert_qr_scan
--    Called by QR scanner on confirm. Determines Present/Late
--    based on grade start_time and stores Manila time.
-- ------------------------------------------------------------
DROP FUNCTION IF EXISTS insert_qr_scan(text, timestamp with time zone);

CREATE FUNCTION insert_qr_scan(
  p_student_id TEXT,
  p_tap_time   TIMESTAMPTZ
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_section    TEXT;
  v_start_time TIME;
  v_manila_ts  TIMESTAMP;
  v_manila_tod TIME;
  v_status     TEXT;
  v_new_log_id INTEGER;
  v_day_start  TIMESTAMP;
  v_day_end    TIMESTAMP;
BEGIN
  SELECT section_name INTO v_section
  FROM students WHERE student_id = p_student_id;

  IF v_section IS NULL THEN
    RAISE EXCEPTION 'Student not found: %', p_student_id;
  END IF;

  SELECT COALESCE(yl.start_time, '07:30:00')
  INTO v_start_time
  FROM sections s
  LEFT JOIN year_levels yl ON yl.year_level_name = s.year_level_name
  WHERE s.section_name = v_section;

  IF v_start_time IS NULL THEN v_start_time := '07:30:00'; END IF;

  v_manila_ts  := p_tap_time AT TIME ZONE 'Asia/Manila';
  v_manila_tod := v_manila_ts::TIME;
  v_status     := CASE WHEN v_manila_tod <= v_start_time THEN 'Present' ELSE 'Late' END;

  v_day_start := DATE_TRUNC('day', v_manila_ts);
  v_day_end   := v_day_start + INTERVAL '1 day' - INTERVAL '1 second';

  UPDATE attendance_logs
  SET deleted_at = NOW()
  WHERE student_id = p_student_id
    AND tap_time >= v_day_start
    AND tap_time <= v_day_end
    AND deleted_at IS NULL;

  PERFORM set_config('app.manual_insert', 'true', true);

  INSERT INTO attendance_logs (student_id, section_snapshot, status, is_cutting, tap_time)
  VALUES (p_student_id, v_section, v_status, false, v_manila_ts)
  RETURNING log_id INTO v_new_log_id;

  -- Force correct status in case trigger overwrote it
  UPDATE attendance_logs SET status = v_status WHERE log_id = v_new_log_id;

  RETURN v_new_log_id;
END;
$$;


-- ------------------------------------------------------------
-- 2. insert_manual_attendance
--    Called by teacher when manually setting attendance status.
--    Stores Manila time, bypasses trigger.
-- ------------------------------------------------------------
DROP FUNCTION IF EXISTS insert_manual_attendance(text, timestamp with time zone, text, text, boolean);

CREATE FUNCTION insert_manual_attendance(
  p_student_id TEXT,
  p_tap_time   TIMESTAMPTZ,
  p_section    TEXT,
  p_status     TEXT,
  p_is_cutting BOOLEAN
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_manila_ts  TIMESTAMP;
  v_new_log_id INTEGER;
  v_day_start  TIMESTAMP;
  v_day_end    TIMESTAMP;
BEGIN
  v_manila_ts := p_tap_time AT TIME ZONE 'Asia/Manila';

  v_day_start := DATE_TRUNC('day', v_manila_ts);
  v_day_end   := v_day_start + INTERVAL '1 day' - INTERVAL '1 second';

  UPDATE attendance_logs
  SET deleted_at = NOW()
  WHERE student_id = p_student_id
    AND tap_time >= v_day_start
    AND tap_time <= v_day_end
    AND deleted_at IS NULL;

  PERFORM set_config('app.manual_insert', 'true', true);

  INSERT INTO attendance_logs (student_id, section_snapshot, status, is_cutting, tap_time)
  VALUES (p_student_id, p_section, p_status, p_is_cutting, v_manila_ts)
  RETURNING log_id INTO v_new_log_id;

  RETURN v_new_log_id;
END;
$$;


-- ------------------------------------------------------------
-- 3. get_teachers
--    Returns list of teacher accounts with assigned sections.
--    Used by admin in Manage Teachers page.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION get_teachers()
RETURNS TABLE (
  user_id       UUID,
  email         TEXT,
  full_name     TEXT,
  section_name  TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    u.id                                AS user_id,
    u.email                             AS email,
    (u.raw_user_meta_data->>'full_name')::TEXT AS full_name,
    ts.section_name                     AS section_name
  FROM auth.users u
  LEFT JOIN teacher_sections ts ON ts.user_id = u.id
  WHERE u.raw_user_meta_data->>'role' = 'teacher'
  ORDER BY u.email;
END;
$$;
