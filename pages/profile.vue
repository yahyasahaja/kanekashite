<template>
  <div class="min-h-screen bg-gray-50 pb-20">
    <div class="bg-white shadow-sm sticky top-0 z-10">
      <div class="flex items-center justify-between p-4">
        <h1 class="text-lg font-semibold">Profile</h1>
      </div>
    </div>

    <div class="p-4 space-y-6">
      <!-- User Info -->
      <div class="bg-white rounded-lg p-6 shadow-sm text-center">
        <div class="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center">
          <span class="text-white text-3xl font-bold">
            {{ user?.name?.charAt(0).toUpperCase() || 'U' }}
          </span>
        </div>
        <h2 class="text-xl font-bold text-gray-800 mb-1">{{ user?.name || 'User' }}</h2>
        <p class="text-sm text-gray-500">Member since {{ formatDate(user?.created_at) }}</p>
      </div>

      <!-- Balance Summary -->
      <div class="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg p-6 text-white">
        <div class="space-y-4">
          <div>
            <p class="text-sm opacity-90">You Borrow</p>
            <p class="text-2xl font-bold">
              <span v-if="balance.borrowed === 0" class="text-green-200">You're fine! 😊</span>
              <span v-else>Rp. {{ formatCurrency(balance.borrowed) }}</span>
            </p>
          </div>
          <div>
            <p class="text-sm opacity-90">You Lent</p>
            <p class="text-2xl font-bold">
              <span v-if="balance.lent === 0" class="text-orange-200">You're good! 😎</span>
              <span v-else>-Rp. {{ formatCurrency(balance.lent) }}</span>
            </p>
          </div>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 gap-4">
        <div class="bg-white rounded-lg p-4 shadow-sm text-center">
          <p class="text-2xl font-bold text-gray-800">{{ totalTrips }}</p>
          <p class="text-sm text-gray-500 mt-1">Total Trips</p>
        </div>
        <div class="bg-white rounded-lg p-4 shadow-sm text-center">
          <p class="text-2xl font-bold text-gray-800">{{ activeTripsCount }}</p>
          <p class="text-sm text-gray-500 mt-1">Active Trips</p>
        </div>
      </div>

      <!-- Logout Button -->
      <button
        @click="handleLogout"
        class="w-full bg-red-600 text-white py-3 rounded-lg font-medium hover:bg-red-700 transition"
      >
        Logout
      </button>
    </div>

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
const { user, logout } = useAuth()
const { getBalance, getTrips, getActiveTrips } = useTrips()
const { formatCurrency } = useCurrency()
const router = useRouter()

const balance = ref({ borrowed: 0, lent: 0 })
const totalTrips = ref(0)
const activeTripsCount = ref(0)

onMounted(async () => {
  await loadData()
})

const loadData = async () => {
  balance.value = await getBalance()
  const trips = await getTrips()
  totalTrips.value = trips.length
  const active = await getActiveTrips()
  activeTripsCount.value = active.length
}

const handleLogout = () => {
  logout()
  router.push('/login')
}


const formatDate = (date: string) => {
  if (!date) return 'N/A'
  const d = new Date(date)
  return d.toLocaleDateString('id-ID', { year: 'numeric', month: 'long' })
}
</script>

