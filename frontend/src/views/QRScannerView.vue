<template>
  <div class="qr-scanner-page">
    <!-- Scanner Card -->
    <div class="qr-scanner-container">
      <div class="qr-scanner-card">
        <h2 class="qr-scanner-title">QR Code Scanner</h2>
        <p class="qr-scanner-subtitle">Scan QR Code to mark attendance</p>

        <div class="scanner-frame" id="scannerFrame">
          <video ref="videoRef" autoplay playsinline></video>
          <canvas ref="canvasRef" style="display: none;"></canvas>
          <div class="scanner-overlay">
            <div class="scanner-corners">
              <div class="corner corner-tl"></div>
              <div class="corner corner-tr"></div>
              <div class="corner corner-bl"></div>
              <div class="corner corner-br"></div>
            </div>
          </div>
          <p class="scanner-instruction">Position QR Code within frame</p>
        </div>

        <button class="start-scan-btn" @click="toggleScanner" :style="{ backgroundColor: isScanning ? '#ef4444' : '#860108' }">
          {{ isScanning ? 'Stop Scan' : 'Start Scan' }}
        </button>
      </div>
    </div>

    <ScanModals
      :showSuccess="showSuccess"
      :showInvalid="showInvalid"
      :showAlready="showAlready"
      :showConnection="showConnection"
      :student="currentStudent"
      @close="hideModals"
      @confirm="confirmScan"
    />
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import jsQR from 'jsqr'
import ScanModals from '../components/ScanModals.vue'
import { supabase } from '../lib/supabase'
import { useAttendanceStore } from '../stores/attendance'

const attendanceStore = useAttendanceStore()

const videoRef = ref(null)
const canvasRef = ref(null)
const isScanning = ref(false)
const showSuccess = ref(false)
const showInvalid = ref(false)
const showAlready = ref(false)
const showConnection = ref(false)
const currentStudent = ref(null)

let stream = null
let animationId = null

function getTodayRange() {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const dateStr = `${year}-${month}-${day}`
  return { start: `${dateStr}T00:00:00+08:00`, end: `${dateStr}T23:59:59+08:00` }
}

async function toggleScanner() {
  if (!isScanning.value) {
    try {
      await startScanner()
    } catch (error) {
      console.error('Error starting scanner:', error)
      showConnection.value = true
      setTimeout(() => showConnection.value = false, 3000)
    }
  } else {
    stopScanner()
  }
}

async function startScanner() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
    })

    videoRef.value.srcObject = stream
    videoRef.value.setAttribute('playsinline', true)
    await videoRef.value.play()

    isScanning.value = true
    scanQRCode()
  } catch (error) {
    console.error('Camera access denied:', error)
    alert('Camera access is required to scan QR codes.')
    throw error
  }
}

function stopScanner() {
  isScanning.value = false

  if (animationId) {
    cancelAnimationFrame(animationId)
    animationId = null
  }

  if (stream) {
    stream.getTracks().forEach(track => track.stop())
    stream = null
  }

  if (videoRef.value) {
    videoRef.value.srcObject = null
  }
}

function scanQRCode() {
  if (!isScanning.value) return

  const video = videoRef.value
  const canvas = canvasRef.value
  const context = canvas.getContext('2d')

  if (video.readyState === video.HAVE_ENOUGH_DATA) {
    const scanWidth = Math.min(video.videoWidth, 640)
    const scanHeight = Math.round(video.videoHeight * (scanWidth / video.videoWidth))
    canvas.width = scanWidth
    canvas.height = scanHeight
    context.drawImage(video, 0, 0, scanWidth, scanHeight)

    const imageData = context.getImageData(0, 0, scanWidth, scanHeight)
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'dontInvert'
    })

    if (code) {
      handleQRCodeDetected(code.data)
      return
    }
  }

  animationId = requestAnimationFrame(scanQRCode)
}

async function handleQRCodeDetected(qrData) {
  stopScanner()

  const { data: student, error } = await supabase
    .from('students')
    .select('student_id, full_name, section_name')
    .eq('student_id', qrData)
    .single()

  if (error || !student) {
    showInvalid.value = true
    setTimeout(() => showInvalid.value = false, 3000)
    return
  }

  const { start, end } = getTodayRange()
  const { data: existing } = await supabase
    .from('attendance_logs')
    .select('log_id')
    .eq('student_id', student.student_id)
    .gte('tap_time', start)
    .lte('tap_time', end)
    .is('deleted_at', null)
    .limit(1)

  if (existing && existing.length > 0) {
    currentStudent.value = { id: student.student_id, name: student.full_name, section: student.section_name }
    showAlready.value = true
    setTimeout(() => { showAlready.value = false; currentStudent.value = null }, 2000)
    return
  }

  const now = new Date()
  const hours = now.getHours()
  const minutes = now.getMinutes()
  const ampm = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 || 12
  const timeString = `${displayHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`
  const currentMinutes = hours * 60 + minutes
  const status = currentMinutes <= 7 * 60 + 30 ? 'Present' : 'Late'

  currentStudent.value = { id: student.student_id, name: student.full_name, section: student.section_name, scanTime: timeString, status }
  showSuccess.value = true
}

async function confirmScan() {
  if (currentStudent.value) {
    const tapTime = new Date().toISOString()
    const { error } = await attendanceStore.insertScanLog(
      currentStudent.value.id,
      tapTime
    )
    if (error) {
      hideModals()
      alert(`Failed to save attendance: ${error.message}`)
      return
    }
    showToast(`Attendance marked for ${currentStudent.value.name}`)
  }
  hideModals()
}

function hideModals() {
  showSuccess.value = false
  showInvalid.value = false
  showAlready.value = false
  showConnection.value = false
  currentStudent.value = null
}

function showToast(message) {
  const toast = document.createElement('div')
  toast.className = 'success-toast show'
  toast.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
    <span>${message}</span>
  `
  document.body.appendChild(toast)
  setTimeout(() => toast.remove(), 3000)
}

onUnmounted(() => {
  stopScanner()
})
</script>

<style scoped>
.qr-scanner-page {
  min-height: calc(100vh - 120px);
  padding: 24px;
}

/* Scanner Card Styles */
.qr-scanner-container {
  max-width: 600px;
  margin: 0 auto;
  min-height: 600px;
  height: 600px;
}

.qr-scanner-card {
  border-radius: 16px;
  padding: 40px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  min-height: 600px;
  height: 600px;
}

.qr-scanner-title {
  font-family: 'Poppins', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #860108;
  margin: 0;
  text-align: center;
}

.qr-scanner-subtitle {
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #6b7280;
  margin: 0 0 16px 0;
  text-align: center;
}

 .scanner-frame {
  position: relative;
  width: 320px;
  height: 320px;
  min-width: 320px;
  min-height: 320px;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.scanner-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.scanner-corners {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 40px;
}

.corner {
  position: absolute;
  width: 50px;
  height: 50px;
  border: 4px solid #860108;
}

.corner-tl {
  top: 40px;
  left: 40px;
  border-right: none;
  border-bottom: none;
}

.corner-tr {
  top: 40px;
  right: 40px;
  border-left: none;
  border-bottom: none;
}

.corner-bl {
  bottom: 40px;
  left: 40px;
  border-right: none;
  border-top: none;
}

.corner-br {
  bottom: 40px;
  right: 40px;
  border-left: none;
  border-top: none;
}

.scanner-instruction {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: #6b7280;
  margin: 0;
  background-color: rgba(255, 255, 255, 0.95);
  padding: 8px 16px;
  border-radius: 20px;
  white-space: nowrap;
}

.start-scan-btn {
  width: 100%;
  max-width: 280px;
  padding: 14px 32px;
  color: white;
  border: none;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(134, 1, 8, 0.3);
  margin-top: 8px;
}

.start-scan-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(134, 1, 8, 0.4);
}

.start-scan-btn:active {
  transform: translateY(0);
}

@media (max-width: 768px) {
  .qr-scanner-page {
    padding: 16px;
    min-height: calc(100vh - 100px);
  }

  .qr-scanner-container {
    max-width: 100%;
    min-height: 500px;
    height: 500px;
  }

  .qr-scanner-card {
    padding: 24px 16px;
    min-height: 500px;
    height: 500px;
  }

  .qr-scanner-title {
    font-size: 20px;
  }

  .qr-scanner-subtitle {
    font-size: 13px;
  }

  .scanner-corners {
    padding: 30px;
  }

  .corner {
    width: 40px;
    height: 40px;
  }

  .corner-tl { top: 30px; left: 30px; }
  .corner-tr { top: 30px; right: 30px; }
  .corner-bl { bottom: 30px; left: 30px; }
  .corner-br { bottom: 30px; right: 30px; }

  .scanner-instruction {
    font-size: 12px;
    padding: 6px 12px;
  }

  .start-scan-btn {
    max-width: 100%;
    padding: 12px 24px;
    font-size: 15px;
  }
}

@media (max-width: 480px) {
  .qr-scanner-page {
    min-height: calc(100vh - 80px);
  }

  .qr-scanner-container {
    min-height: 450px;
    height: 450px;
  }

  .qr-scanner-card {
    padding: 20px 12px;
    gap: 12px;
    min-height: 450px;
    height: 450px;
  }

  .qr-scanner-title {
    font-size: 18px;
  }

  .qr-scanner-subtitle {
    font-size: 12px;
    margin-bottom: 8px;
  }

  .scanner-corners {
    padding: 24px;
  }

  .corner {
    width: 32px;
    height: 32px;
    border-width: 3px;
  }

  .corner-tl { top: 24px; left: 24px; }
  .corner-tr { top: 24px; right: 24px; }
  .corner-bl { bottom: 24px; left: 24px; }
  .corner-br { bottom: 24px; right: 24px; }

  .scanner-instruction {
    font-size: 11px;
    padding: 5px 10px;
  }

  .start-scan-btn {
    padding: 10px 20px;
    font-size: 14px;
  }
}
</style>
