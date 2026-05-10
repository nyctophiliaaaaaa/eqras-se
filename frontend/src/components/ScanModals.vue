<template>
  <!-- Success Modal -->
  <div class="scan-modal" v-if="showSuccess">
    <div class="modal-content modal-success">
      <h3 class="modal-title">Scan Successful!</h3>
      <div class="student-avatar">
        <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5" width="56" height="56">
          <circle cx="12" cy="8" r="4"/>
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
        </svg>
      </div>
      <div class="scan-details">
        <div class="detail-row">
          <span class="detail-label">Student:</span>
          <span class="detail-value">{{ student?.name }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Section:</span>
          <span class="detail-value">{{ student?.section }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Time Recorded:</span>
          <span class="detail-value">{{ student?.scanTime }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Status:</span>
          <span class="detail-value" :class="student?.status === 'Present' ? 'status-ontime' : 'status-late'">
            {{ student?.status }}
          </span>
        </div>
      </div>
      <div class="modal-buttons">
        <button class="modal-btn btn-confirm" @click="$emit('confirm')">Confirm</button>
        <button class="modal-btn btn-cancel" @click="$emit('close')">Cancel</button>
      </div>
    </div>
  </div>

  <!-- Invalid Modal -->
  <div class="scan-modal" v-if="showInvalid" @click.self="$emit('close')">
    <div class="modal-content modal-invalid">
      <h3 class="modal-title">Scan INVALID!</h3>
      <div class="scan-details">
        <div class="detail-row">
          <span class="detail-label">Student:</span>
          <span class="detail-value">------</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Section:</span>
          <span class="detail-value">------</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Time Recorded:</span>
          <span class="detail-value">------</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Status:</span>
          <span class="detail-value">------</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Already Scanned Modal -->
  <div class="scan-modal" v-if="showAlready" @click.self="$emit('close')">
    <div class="modal-content modal-already">
      <h3 class="modal-title">ALREADY SCANNED!</h3>
      <div class="student-avatar">
        <img :src="student?.avatar" alt="Student">
      </div>
      <div class="scan-details">
        <div class="detail-row">
          <span class="detail-label">Student:</span>
          <span class="detail-value">{{ student?.name }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Section:</span>
          <span class="detail-value">{{ student?.section }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Time Recorded:</span>
          <span class="detail-value">{{ student?.scanTime }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Status:</span>
          <span class="detail-value" :class="student?.status === 'On Time' ? 'status-ontime' : 'status-late'">
            {{ student?.status }}
          </span>
        </div>
      </div>
    </div>
  </div>

  <!-- Connection Lost Modal -->
  <div class="scan-modal" v-if="showConnection" @click.self="$emit('close')">
    <div class="modal-content modal-connection">
      <h3 class="modal-title">CONNECTION LOST!</h3>
      <div class="scan-details">
        <div class="detail-row">
          <span class="detail-label">Student:</span>
          <span class="detail-value">------</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Section:</span>
          <span class="detail-value">------</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Time Recorded:</span>
          <span class="detail-value">------</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Status:</span>
          <span class="detail-value">------</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  showSuccess: Boolean,
  showInvalid: Boolean,
  showAlready: Boolean,
  showConnection: Boolean,
  student: Object
})

defineEmits(['close', 'confirm'])
</script>

<style scoped>
.scan-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10001;
  padding: 20px;
}

.modal-content {
  background-color: white;
  border-radius: 12px;
  padding: 32px;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-title {
  font-family: 'Poppins', sans-serif;
  font-size: 24px;
  font-weight: 700;
  text-align: center;
  margin: 0 0 24px 0;
}

.modal-success .modal-title {
  color: #22c55e;
}

.modal-invalid .modal-title {
  color: #ef4444;
}

.modal-already .modal-title {
  color: #f59e0b;
}

.modal-connection .modal-title {
  color: #6b7280;
}

.student-avatar {
  width: 120px;
  height: 120px;
  margin: 0 auto 24px;
  border-radius: 50%;
  overflow: hidden;
  border: 4px solid #e5e7eb;
}

.student-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.scan-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #e5e7eb;
}

.detail-label {
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.detail-value {
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.status-late {
  color: #f59e0b !important;
  font-weight: 700 !important;
}

.status-ontime {
  color: #22c55e !important;
  font-weight: 700 !important;
}

.modal-buttons {
  display: flex;
  gap: 12px;
}

.modal-btn {
  flex: 1;
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-confirm {
  background-color: #860108;
  color: white;
}

.btn-confirm:hover {
  background-color: #a00109;
  transform: translateY(-1px);
}

.btn-cancel {
  background-color: white;
  color: #860108;
  border: 2px solid #860108;
}

.btn-cancel:hover {
  background-color: #f9fafb;
}

@media (max-width: 768px) {
  .modal-content {
    padding: 24px;
  }
  
  .modal-title {
    font-size: 20px;
  }
}
</style>