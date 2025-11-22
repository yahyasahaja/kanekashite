<template>
  <div class="min-h-screen bg-gray-50 pb-20">
    <!-- Balance Summary -->
    <div class="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white">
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

    <div class="p-4 space-y-6">
      <!-- Active Transactions -->
      <div v-if="activeTrips.length > 0">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-lg font-semibold text-gray-800">Active Transaction</h2>
          <NuxtLink to="/transaction-history" class="text-blue-600 text-sm">See all</NuxtLink>
        </div>
        <div class="space-y-3">
          <NuxtLink
            v-for="trip in activeTrips.slice(0, 5)"
            :key="trip.id"
            :to="`/trip/${trip.id}`"
            class="block bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition"
          >
            <div class="flex justify-between items-start mb-2">
              <div class="flex-1">
                <h3 class="font-semibold text-gray-800">{{ trip.title }}</h3>
                <p v-if="trip.description" class="text-sm text-gray-600 mt-1">{{ trip.description }}</p>
              </div>
              <div class="text-right">
                <p class="font-semibold text-gray-800">Rp. {{ formatCurrency(trip.userAmount) }}</p>
              </div>
            </div>
            <div class="flex items-center gap-2 flex-wrap mt-2">
              <span
                v-for="tag in trip.tags"
                :key="tag"
                class="px-2 py-1 text-xs rounded-full"
                :class="getTagColor(tag)"
              >
                {{ tag }}
              </span>
            </div>
            <div class="flex justify-between items-center mt-3 text-sm text-gray-500">
              <span>{{ formatDate(trip.created_date) }}</span>
              <span v-if="trip.due_date">{{ getTimeLeft(trip.due_date) }}</span>
            </div>
          </NuxtLink>
        </div>
      </div>

      <!-- Transaction History -->
      <div>
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-lg font-semibold text-gray-800">Transaction History</h2>
          <NuxtLink to="/transaction-history" class="text-blue-600 text-sm">See all</NuxtLink>
        </div>
        <div class="space-y-3">
          <div
            v-for="trip in recentTrips.slice(0, 3)"
            :key="trip.id"
            class="bg-white rounded-lg p-4 shadow-sm"
          >
            <div class="flex justify-between items-center">
              <div class="flex-1">
                <h3 class="font-medium text-gray-800">{{ trip.title }}</h3>
                <p class="text-sm mt-1">
                  <span v-if="trip.transaction_type === 'borrow'" class="text-green-600 font-semibold">+{{ formatCurrency(trip.userAmount) }}</span>
                  <span v-else class="text-orange-600 font-semibold">-{{ formatCurrency(trip.userAmount) }}</span>
                </p>
              </div>
              <span class="text-sm text-gray-500">{{ formatDate(trip.created_date) }}</span>
            </div>
          </div>
          <div v-if="recentTrips.length === 0" class="text-center py-8 text-gray-500">
            No transaction history yet
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Navigation -->
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
const { getActiveTrips, getBalance } = useTrips()
const { getTrips } = useTrips()
const { formatCurrency } = useCurrency()

const balance = ref({ borrowed: 0, lent: 0 })
const activeTrips = ref([])
const recentTrips = ref([])
const loading = ref(true)

onMounted(async () => {
  await loadData()
})

const loadData = async () => {
  loading.value = true
  try {
    balance.value = await getBalance()
    activeTrips.value = await getActiveTrips()
    recentTrips.value = await getTrips()
  } catch (error) {
    console.error('Error loading data:', error)
  } finally {
    loading.value = false
  }
}

const formatDate = (date: string) => {
  const d = new Date(date)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

const getTimeLeft = (dueDate: string) => {
  const due = new Date(dueDate)
  const today = new Date()
  const diffTime = due.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return 'Overdue'
  if (diffDays === 0) return 'Due today'
  if (diffDays === 1) return '1 day left'
  if (diffDays < 30) return `${diffDays} days left`
  const months = Math.floor(diffDays / 30)
  return `${months} month${months > 1 ? 's' : ''} left`
}

const getTagColor = (tag: string) => {
  const colors = [
    'bg-blue-100 text-blue-800',
    'bg-green-100 text-green-800',
    'bg-yellow-100 text-yellow-800',
    'bg-purple-100 text-purple-800',
    'bg-red-100 text-red-800'
  ]
  const index = tag.length % colors.length
  return colors[index]
}
</script>

