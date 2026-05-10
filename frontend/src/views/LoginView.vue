<template>
  <div class="login-page">
    <!-- Logout Success Toast -->
    <div v-if="showLogoutToast" class="logout-toast">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <path d="m9 12 2 2 4-4"/>
      </svg>
      <span>You have been successfully logged out.</span>
    </div>

    <div class="login-container">
      <!-- Left Side - School Info -->
      <div class="login-left">
        <div class="logo-container">
          <img src="/logo.svg" alt="Emmaus Christian School Logo" class="school-logo" />
        </div>
        <h1 class="system-title">Emmaus QR Attendance System (E - QRAS)</h1>
        <p class="tagline">"Smart Attendance, Smarter Learning"</p>
      </div>

      <!-- Right Side - Login Form -->
      <div class="login-right">
        <h2 class="login-heading">LOGIN</h2>

        <form @submit.prevent="handleLogin" class="login-form">
          <!-- Error Message -->
          <div v-if="loginError" class="error-message">
            {{ loginError }}
          </div>
          <div class="form-group">
            <label for="username">Enter your username</label>
            <input
              id="username"
              v-model="username"
              type="text"
              placeholder="Username"
              required
            />
          </div>

          <div class="form-group">
            <label for="password">Enter your Password</label>
            <div class="password-input-wrapper">
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Password"
                required
              />
              <button
                type="button"
                class="toggle-password"
                @click="showPassword = !showPassword"
              >
                <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              </button>
            </div>
          </div>

          <div class="form-options">
            <label class="remember-me">
              <input type="checkbox" v-model="rememberMe" />
              <span>Remember me</span>
            </label>
            <a href="#" class="forgot-password">Forgot Password?</a>
          </div>

          <button type="submit" class="login-button" :disabled="isLoading">
            {{ isLoading ? 'Logging in...' : 'Login' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const username = ref('')
const password = ref('')
const rememberMe = ref(false)
const showPassword = ref(false)
const showLogoutToast = ref(false)
const loginError = ref('')
const isLoading = ref(false)

onMounted(() => {
  if (route.query.logout === 'success') {
    showLogoutToast.value = true
    setTimeout(() => { showLogoutToast.value = false }, 3000)
    router.replace({ query: {} })
  }
})

const handleLogin = async () => {
  loginError.value = ''
  isLoading.value  = true
  try {
    await userStore.login(username.value, password.value)
    router.push('/dashboard')
  } catch (err) {
    loginError.value = err.message === 'Invalid login credentials'
      ? 'Invalid email or password'
      : (err.message || 'Login failed. Please try again.')
    isLoading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  width: 100vw;
  display: flex;
  align-items: center;
  justify-content: center;
  background-image: url('/yellowbg.png');
  background-size: 100% 100%;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  padding: 20px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

/* Logout Success Toast */
.logout-toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  background-color: #6cc24a;
  color: white;
  padding: 14px 24px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.95rem;
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 10000;
  animation: slideDown 0.3s ease;
}

.logout-toast svg {
  flex-shrink: 0;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.login-container {
  display: flex;
  width: 100%;
  max-width: 900px;
  min-height: 500px;
  background: white;
  border-radius: 0;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

/* Left Side */
.login-left {
  flex: 1;
  background-color: #800000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  text-align: center;
}

.logo-container {
  margin-bottom: 20px;
}

.school-logo {
  width: 150px;
  height: 150px;
  object-fit: contain;
}

.system-title {
  color: #FFD700;
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 10px;
  line-height: 1.4;
  white-space: nowrap;
}

.tagline {
  color: #FFA500;
  font-size: 0.95rem;
  font-style: italic;
}

/* Right Side */
.login-right {
  flex: 1;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 50px;
}

.login-heading {
  color: #800000;
  font-size: 1.8rem;
  font-weight: 700;
  text-align: center;
  margin-bottom: 35px;
}

.error-message {
  background-color: #ffebee;
  color: #c62828;
  padding: 12px 16px;
  border-radius: 6px;
  font-size: 0.9rem;
  text-align: center;
  border: 1px solid #ef9a9a;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  color: #800000;
  font-size: 0.9rem;
  font-weight: 500;
}

.form-group input {
  padding: 12px 15px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 0.95rem;
  transition: border-color 0.3s;
}

.form-group input:focus {
  outline: none;
  border-color: #800000;
}

.password-input-wrapper {
  position: relative;
}

.password-input-wrapper input {
  width: 100%;
  padding-right: 45px;
}

.toggle-password {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  color: #888;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toggle-password:hover {
  color: #666;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  color: #555;
}

.remember-me input[type="checkbox"] {
  width: 14px;
  height: 14px;
  cursor: pointer;
}

.forgot-password {
  color: #800000;
  text-decoration: none;
  font-weight: 500;
}

.forgot-password:hover {
  text-decoration: underline;
}

.login-button {
  background-color: #800000;
  color: white;
  border: none;
  padding: 14px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s;
  margin-top: 10px;
}

.login-button:hover {
  background-color: #660000;
}

.login-button:disabled {
  background-color: #999;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 900px) {
  .login-container {
    max-width: 95%;
    min-height: auto;
  }

  .login-left {
    padding: 30px;
  }

  .school-logo {
    width: 120px;
    height: 120px;
  }

  .system-title {
    font-size: 1.2rem;
  }
}

@media (max-width: 768px) {
  .login-page {
    padding: 16px;
    position: relative;
    height: auto;
    min-height: 100vh;
  }

  .login-container {
    flex-direction: column;
    max-width: 100%;
    min-height: auto;
  }

  .login-left {
    padding: 24px;
  }

  .school-logo {
    width: 80px;
    height: 80px;
  }

  .system-title {
    font-size: 1rem;
    white-space: normal;
    word-wrap: break-word;
  }

  .tagline {
    font-size: 0.85rem;
  }

  .login-right {
    padding: 24px;
  }

  .login-heading {
    font-size: 1.5rem;
    margin-bottom: 24px;
  }

  .login-form {
    gap: 16px;
  }
}

@media (max-width: 480px) {
  .login-page {
    padding: 12px;
  }

  .login-left {
    padding: 20px;
  }

  .school-logo {
    width: 60px;
    height: 60px;
  }

  .system-title {
    font-size: 0.9rem;
  }

  .tagline {
    font-size: 0.75rem;
  }

  .login-right {
    padding: 20px;
  }

  .login-heading {
    font-size: 1.3rem;
  }

  .form-group input {
    padding: 10px 12px;
    font-size: 0.9rem;
  }

  .form-options {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .login-button {
    padding: 12px;
  }
}
</style>
