<template>
  <div class="min-h-screen bg-gray-50 pb-20">
    <div class="bg-white shadow-sm sticky top-0 z-10">
      <div class="flex items-center justify-between p-4">
        <button @click="$router.back()" class="p-2 hover:bg-gray-100 rounded-lg">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-semibold">Transaction History</h1>
        <div class="w-10"></div>
      </div>
    </div>

    <div class="p-4 space-y-3">
      <div v-if="loading" class="text-center py-8 text-gray-500">
        Loading...
      </div>
      <div v-else-if="trips.length === 0" class="text-center py-8 text-gray-500">
        No transaction history yet
      </div>
      <NuxtLink
        v-for="trip in trips"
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

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
const { getTrips } = useTrips()
const { formatCurrency } = useCurrency()

const trips = ref([])
const loading = ref(true)

onMounted(async () => {
  await loadTrips()
})

const loadTrips = async () => {
  loading.value = true
  try {
    trips.value = await getTrips()
  } catch (error) {
    console.error('Error loading trips:', error)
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

