<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
      <div class="text-center mb-8">
        <div class="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center">
          <span class="text-white text-2xl font-bold">KK</span>
        </div>
        <h1 class="text-2xl font-bold text-gray-800">Kane Kashite</h1>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-6">
        <div>
          <label for="name" class="block text-sm font-medium text-gray-700 mb-2">
            Login as
          </label>
          <div class="relative">
            <input
              id="name"
              v-model="name"
              type="text"
              placeholder="Input name"
              required
              class="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
            <button
              v-if="name"
              type="button"
              @click="name = ''"
              class="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded"
            >
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div v-else class="absolute right-3 top-1/2 -translate-y-1/2">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="!loading">Login</span>
          <span v-else>Logging in...</span>
        </button>

        <p v-if="error" class="text-red-500 text-sm text-center">{{ error }}</p>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: false
})

const { login } = useAuth()
const router = useRouter()

const name = ref('')
const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  if (!name.value.trim()) {
    error.value = 'Please enter your name'
    return
  }

  loading.value = true
  error.value = ''

  const result = await login(name.value.trim())

  if (result.success) {
    router.push('/')
  } else {
    error.value = result.error || 'Login failed. Please try again.'
  }

  loading.value = false
}
</script>

