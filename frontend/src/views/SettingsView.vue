<template>
  <div class="settings-container">
    <input type="file" ref="fileInput" accept="image/*" style="display: none" @change="handleFileSelect">

    <!-- Profile Section -->
    <div class="profile-section">
      <div class="profile-picture-wrapper">
        <img v-if="userStore.profile.avatar" :src="userStore.profile.avatar" class="profile-picture" alt="Profile">
        <svg v-else class="profile-picture" width="120" height="120" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="60" fill="#E5E7EB"/>
          <path d="M60 60C69.9411 60 78 51.9411 78 42C78 32.0589 69.9411 24 60 24C50.0589 24 42 32.0589 42 42C42 51.9411 50.0589 60 60 60Z" fill="#9CA3AF"/>
          <path d="M60 66C46.7452 66 36 72.268 36 80V96H84V80C84 72.268 73.2548 66 60 66Z" fill="#9CA3AF"/>
        </svg>
        <button class="camera-button" @click="openProfileModal">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
          </svg>
        </button>
      </div>
      <div class="profile-info">
        <h2 class="profile-name">{{ userStore.profile.name }}</h2>
        <p class="profile-role">{{ userStore.profile.roleLabel }}</p>
      </div>
    </div>

    <!-- Settings Grid -->
    <div class="settings-grid">
      <!-- Personal Profile Card -->
      <div class="settings-card">
        <h3 class="card-title">Personal Profile</h3>
        <div class="form-fields">
          <div class="form-field">
            <label class="field-label">First Name</label>
            <input
              type="text"
              v-model="personalProfile.firstName"
              class="form-input readonly"
              placeholder=""
              readonly
              tabindex="-1"
            >
          </div>
          <div class="form-field">
            <label class="field-label">Last Name</label>
            <input
              type="text"
              v-model="personalProfile.lastName"
              class="form-input readonly"
              placeholder=""
              readonly
              tabindex="-1"
            >
          </div>
          <div class="form-field">
            <label class="field-label">Phone Number</label>
            <input
              type="text"
              v-model="personalProfile.phoneNumber"
              class="form-input readonly"
              placeholder=""
              readonly
              tabindex="-1"
            >
          </div>
          <div class="form-field">
            <label class="field-label">Address</label>
            <textarea
              v-model="personalProfile.address"
              class="form-textarea readonly"
              rows="3"
              placeholder=""
              readonly
              tabindex="-1"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Account Profile Card -->
      <div class="settings-card">
        <h3 class="card-title">Account Profile</h3>
        <div class="form-fields">
          <div class="form-field">
            <label class="field-label">Email</label>
            <input
              type="email"
              v-model="accountProfile.email"
              class="form-input"
              placeholder=""
            >
          </div>
          <div class="form-field">
            <label class="field-label">Change Password</label>
            <div class="password-input-wrapper">
              <input
                :type="showCurrent ? 'text' : 'password'"
                v-model="passwords.current"
                class="form-input"
                placeholder="Current Password"
              >
              <button type="button" class="eye-btn" @click="showCurrent = !showCurrent">
                <svg v-if="!showCurrent" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              </button>
            </div>
            <div class="password-input-wrapper">
              <input
                :type="showConfirm ? 'text' : 'password'"
                v-model="passwords.confirm"
                class="form-input"
                placeholder="Confirm Password"
              >
              <button type="button" class="eye-btn" @click="showConfirm = !showConfirm">
                <svg v-if="!showConfirm" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              </button>
            </div>
          </div>
          <button type="button" class="update-btn" @click="updatePassword">Update Password</button>
        </div>
      </div>
    </div>

    <!-- Profile Picture Modal (UNCHANGED) -->
    <div v-if="showProfileModal" class="profile-modal-overlay" @click.self="closeProfileModal">
      <div class="profile-modal">
        <!-- Close Button -->
        <button class="close-btn" @click="closeProfileModal">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <!-- Modal Title -->
        <h2 class="modal-title">Change Profile Picture</h2>

        <!-- Profile Preview -->
        <div class="modal-preview">
          <img v-if="previewAvatar || userStore.profile.avatar" :src="previewAvatar || userStore.profile.avatar" class="preview-image" alt="Profile Preview">
          <svg v-else class="preview-image default-avatar" width="150" height="150" viewBox="0 0 150 150" fill="none">
            <circle cx="75" cy="75" r="75" fill="#E5E7EB"/>
            <path d="M75 75C87.4264 75 97.5 64.9264 97.5 52.5C97.5 40.0736 87.4264 30 75 30C62.5736 30 52.5 40.0736 52.5 52.5C52.5 64.9264 62.5736 75 75 75Z" fill="#9CA3AF"/>
            <path d="M75 82.5C58.4315 82.5 45 92.835 45 105.75V127.5H105V105.75C105 92.835 91.5685 82.5 75 82.5Z" fill="#9CA3AF"/>
          </svg>
        </div>

        <!-- Upload Button Row -->
        <div class="upload-row">
          <button class="upload-btn" @click="triggerFileInput">
            Upload New Photo
          </button>
          <button
            class="remove-btn"
            :class="{ disabled: !userStore.profile.avatar && !previewAvatar }"
            :disabled="!userStore.profile.avatar && !previewAvatar"
            @click="removePhoto"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            Remove Photo
          </button>
        </div>

        <!-- File Info -->
        <div class="file-info">
          <span v-if="selectedFileName">{{ selectedFileName }}</span>
          <span v-else>No file selected. (Max 5MB, .jpg or .png)</span>
        </div>

        <!-- Action Buttons -->
        <div class="modal-actions">
          <button class="cancel-btn" @click="closeProfileModal">Cancel</button>
          <button class="save-btn" @click="saveProfilePicture" :disabled="!selectedFile && !isRemovingPhoto">Save Changes</button>
        </div>
      </div>
    </div>

    <!-- Password Success Modal -->
    <div v-if="showPasswordSuccessModal" class="profile-modal-overlay" @click.self="closePasswordSuccessModal">
      <div class="success-modal">
        <!-- Close Button -->
        <button class="success-close-btn" @click="closePasswordSuccessModal">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <!-- Success Icon -->
        <div class="success-icon">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
            <circle cx="40" cy="40" r="35" stroke="#5CB85C" stroke-width="6" fill="none"/>
            <path d="M25 42L35 52L55 32" stroke="#5CB85C" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          </svg>
        </div>

        <!-- Modal Title -->
        <h2 class="success-title">Password Successfully Changed!</h2>

        <!-- Modal Description -->
        <p class="success-description">
          Your password has been updated.<br>
          You can now use your new password to log in.
        </p>

        <!-- Close Button -->
        <div class="success-actions">
          <button class="close-modal-btn" @click="closePasswordSuccessModal">Close</button>
        </div>
      </div>
    </div>

    <!-- Password Error Modal -->
    <div v-if="showPasswordErrorModal" class="profile-modal-overlay" @click.self="closePasswordErrorModal">
      <div class="error-modal">
        <!-- Close Button -->
        <button class="error-close-btn" @click="closePasswordErrorModal">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <!-- Error Icon -->
        <div class="error-icon">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="28" stroke="#EF4444" stroke-width="4" fill="none"/>
            <line x1="24" y1="24" x2="40" y2="40" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/>
            <line x1="40" y1="24" x2="24" y2="40" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/>
          </svg>
        </div>

        <!-- Modal Title -->
        <h2 class="error-title">Incorrect Password!</h2>

        <!-- Modal Description -->
        <p class="error-description">
          The current password you entered is incorrect.<br>
          Please try again.
        </p>

        <!-- Close Button -->
        <div class="error-actions">
          <button class="close-error-btn" @click="closePasswordErrorModal">Try Again</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()
const fileInput = ref(null)
const showCurrent = ref(false)
const showConfirm = ref(false)

// Profile Modal State
const showProfileModal = ref(false)
const previewAvatar = ref(null)
const selectedFile = ref(null)
const selectedFileName = ref('')
const isRemovingPhoto = ref(false)

// Password Success Modal State
const showPasswordSuccessModal = ref(false)

// Password Error Modal State
const showPasswordErrorModal = ref(false)

const passwords = reactive({
  current: '',
  confirm: ''
})

// Personal Profile Data - Pre-filled and readonly
const personalProfile = reactive({
  firstName: 'Francis',
  lastName: 'Trinidad',
  phoneNumber: '09123456789',
  address: 'Sampaloc Manila'
})

// Account Profile Data
const accountProfile = reactive({
  email: ''
})


function updatePassword() {
  if (!passwords.current || !passwords.confirm) {
    alert('Please fill in all password fields.')
    return
  }

  // Check if current password is correct
  if (!userStore.validatePassword(passwords.current)) {
    showPasswordErrorModal.value = true
    return
  }

  if (passwords.current === passwords.confirm) {
    alert('New password cannot be the same as current password.')
    return
  }

  if (passwords.confirm.length < 8) {
    alert('Password must be at least 8 characters long.')
    return
  }

  // Update the password in the store
  userStore.updatePassword(passwords.confirm)
  showPasswordSuccessModal.value = true
  passwords.current = ''
  passwords.confirm = ''
}

// Profile Modal Functions
function openProfileModal() {
  showProfileModal.value = true
  previewAvatar.value = null
  selectedFile.value = null
  selectedFileName.value = ''
  isRemovingPhoto.value = false
}

function closeProfileModal() {
  showProfileModal.value = false
  previewAvatar.value = null
  selectedFile.value = null
  selectedFileName.value = ''
}

function closePasswordSuccessModal() {
  showPasswordSuccessModal.value = false
}

function closePasswordErrorModal() {
  showPasswordErrorModal.value = false
}

function triggerFileInput() {
  fileInput.value.click()
}

function handleFileSelect(event) {
  const file = event.target.files[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    alert('Please select a valid image file.')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    alert('Image size must be less than 5MB.')
    return
  }

  selectedFile.value = file
  selectedFileName.value = file.name

  const reader = new FileReader()
  reader.onload = (e) => {
    previewAvatar.value = e.target.result
  }
  reader.readAsDataURL(file)
}

function removePhoto() {
  previewAvatar.value = null
  selectedFile.value = null
  selectedFileName.value = ''
  isRemovingPhoto.value = true
}

function saveProfilePicture() {
  if (isRemovingPhoto.value) {
    // Remove the photo
    userStore.updateProfile({ avatar: null })
    showToast('Profile picture removed successfully!')
    closeProfileModal()
  } else if (selectedFile.value && previewAvatar.value) {
    userStore.updateProfile({ avatar: previewAvatar.value })
    showToast('Profile picture updated successfully!')
    closeProfileModal()
  }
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
</script>

<style scoped>
.settings-container {
  padding: 24px;
  max-width: 1000px;
  margin: 0 auto;
}

/* Profile Section - Updated Layout */
.profile-section {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 32px;
}

.profile-picture-wrapper {
  position: relative;
  width: 120px;
  height: 120px;
}

.profile-picture {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
}

.camera-button {
  position: absolute;
  bottom: 5px;
  right: 5px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #860108;
  border: 3px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.camera-button:hover {
  background-color: #6b0a0a;
  transform: scale(1.05);
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.profile-name {
  font-family: 'Poppins', sans-serif;
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.profile-role {
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #9ca3af;
  margin: 0;
}

/* Settings Grid */
.settings-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 32px;
}

.settings-card {
  background-color: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;
}

.card-title {
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 20px 0;
}

/* Form Fields */
.form-fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: #6b7280;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  color: #374151;
  background-color: white;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #860108;
}

.form-input.readonly,
.form-textarea.readonly {
  background-color: #f9fafb;
  color: #6b7280;
  cursor: default;
  pointer-events: none;
}

.form-textarea {
  resize: none;
  min-height: 80px;
}

/* Password Input Wrapper */
.password-input-wrapper {
  position: relative;
  margin-bottom: 8px;
}

.password-input-wrapper .form-input {
  padding-right: 40px;
}

.eye-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.update-btn {
  width: fit-content;
  padding: 10px 20px;
  background-color: #860108;
  color: white;
  border: none;
  border-radius: 6px;
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 4px;
}

.update-btn:hover {
  background-color: #6b0a0a;
}

/* Profile Picture Modal - UNCHANGED */
.profile-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.profile-modal {
  background-color: white;
  border-radius: 16px;
  padding: 32px 40px;
  width: 100%;
  max-width: 420px;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  border: none;
  background: none;
  cursor: pointer;
  color: #374151;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
}

.close-btn:hover {
  color: #000000;
}

.modal-title {
  font-family: 'Poppins', sans-serif;
  font-size: 22px;
  font-weight: 600;
  color: #374151;
  text-align: center;
  margin: 0 0 24px 0;
}

.modal-preview {
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
}

.preview-image {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  object-fit: cover;
}

.preview-image.default-avatar {
  background-color: #f3f4f6;
}

.upload-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.upload-btn {
  flex: 1;
  padding: 12px 20px;
  background-color: #860108;
  color: white;
  border: none;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.upload-btn:hover {
  background-color: #6b0a0a;
}

.remove-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background-color: transparent;
  color: #6b7280;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.remove-btn:hover:not(:disabled) {
  background-color: #fee2e2;
  color: #dc2626;
  border-color: #fecaca;
}

.remove-btn:disabled,
.remove-btn.disabled {
  color: #d1d5db;
  border-color: #e5e7eb;
  cursor: not-allowed;
  background-color: transparent;
}

.remove-btn:disabled svg,
.remove-btn.disabled svg {
  color: #d1d5db;
}

.file-info {
  background-color: #f3f4f6;
  border-radius: 6px;
  padding: 10px 16px;
  margin-bottom: 24px;
  text-align: center;
}

.file-info span {
  font-family: 'Poppins', sans-serif;
  font-size: 13px;
  color: #9ca3af;
}

.modal-actions {
  display: flex;
  gap: 12px;
}

.cancel-btn {
  flex: 1;
  padding: 12px 20px;
  background-color: white;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background-color: #f9fafb;
}

.save-btn {
  flex: 1;
  padding: 12px 20px;
  background-color: #860108;
  color: white;
  border: none;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.save-btn:hover:not(:disabled) {
  background-color: #6b0a0a;
}

.save-btn:disabled {
  background-color: #d1d5db;
  cursor: not-allowed;
}

/* Password Success Modal */
.success-modal {
  background-color: white;
  border-radius: 16px;
  width: 100%;
  max-width: 500px;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  text-align: center;
  padding: 40px 48px 32px;
}

.success-close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  border: none;
  background: none;
  cursor: pointer;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
}

.success-close-btn:hover {
  color: #1f2937;
}

.success-icon {
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
}

.success-title {
  font-family: 'Poppins', sans-serif;
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin: 0 0 16px 0;
}

.success-description {
  font-family: 'Poppins', sans-serif;
  font-size: 16px;
  color: #666;
  margin: 0 0 32px 0;
  line-height: 1.5;
}

.success-actions {
  display: flex;
  justify-content: center;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
}

.close-modal-btn {
  padding: 12px 48px;
  background-color: #e5e5e5;
  color: #333;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 120px;
}

.close-modal-btn:hover {
  background-color: #d9d9d9;
}

/* Password Error Modal */
.error-modal {
  background-color: white;
  border-radius: 16px;
  width: 100%;
  max-width: 420px;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  text-align: center;
  padding: 32px 40px 28px;
}

.error-close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  border: none;
  background: none;
  cursor: pointer;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
}

.error-close-btn:hover {
  color: #1f2937;
}

.error-icon {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
}

.error-title {
  font-family: 'Poppins', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 12px 0;
}

.error-description {
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 24px 0;
  line-height: 1.5;
}

.error-actions {
  display: flex;
  justify-content: center;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}

.close-error-btn {
  padding: 10px 40px;
  background-color: #e5e5e5;
  color: #333;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 120px;
}

.close-error-btn:hover {
  background-color: #d9d9d9;
}

/* Responsive */
@media (max-width: 768px) {
  .settings-container {
    padding: 16px;
  }

  .settings-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .profile-section {
    margin-bottom: 24px;
  }

  .profile-picture-wrapper,
  .profile-picture {
    width: 100px;
    height: 100px;
  }

  .camera-button {
    width: 32px;
    height: 32px;
  }

  .profile-name {
    font-size: 20px;
  }

  .profile-modal {
    margin: 16px;
    padding: 24px;
  }

  .preview-image {
    width: 120px;
    height: 120px;
  }

  .success-modal {
    margin: 20px;
    padding: 32px 24px;
  }

  .success-title {
    font-size: 22px;
  }

  .success-description {
    font-size: 14px;
  }

  .close-modal-btn {
    width: 100%;
  }

  .error-modal {
    margin: 20px;
    padding: 28px 24px 24px;
  }

  .error-title {
    font-size: 20px;
  }

  .error-description {
    font-size: 13px;
  }

  .close-error-btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .profile-picture-wrapper,
  .profile-picture {
    width: 80px;
    height: 80px;
  }

  .profile-name {
    font-size: 18px;
  }

  .settings-card {
    padding: 20px;
  }

  .modal-title {
    font-size: 18px;
  }

  .upload-row {
    flex-direction: column;
  }

  .upload-btn,
  .remove-btn {
    width: 100%;
    justify-content: center;
  }

  .success-modal {
    margin: 16px;
    padding: 32px 20px;
  }

  .success-title {
    font-size: 20px;
  }

  .success-description {
    font-size: 13px;
  }

  .close-modal-btn {
    width: 100%;
  }

  .error-modal {
    margin: 16px;
    padding: 24px 20px 20px;
  }

  .error-title {
    font-size: 18px;
  }

  .error-description {
    font-size: 12px;
  }

  .close-error-btn {
    width: 100%;
  }
}
</style>
