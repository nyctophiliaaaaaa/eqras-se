-- ============================================================
-- E-QRAS RLS Policies for teacher_sections table
-- ============================================================

-- Admin: full access
CREATE POLICY "admin_all" ON teacher_sections
  FOR ALL
  TO authenticated
  USING (
    (SELECT raw_user_meta_data->>'role' FROM auth.users WHERE id = auth.uid()) = 'admin'
  );

-- Teacher: can only read their own assignment
CREATE POLICY "teacher_read_own" ON teacher_sections
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());
