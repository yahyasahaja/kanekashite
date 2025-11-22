<template>
  <div v-if="trip" class="min-h-screen bg-gray-50 pb-20">
    <!-- Header -->
    <div class="bg-white shadow-sm sticky top-0 z-10">
      <div class="flex items-center justify-between p-4">
        <button @click="$router.back()" class="p-2 hover:bg-gray-100 rounded-lg">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-semibold">Trip Detail</h1>
        <div class="w-10"></div>
      </div>
    </div>

    <div class="p-4 space-y-6">
      <!-- Trip Info -->
      <div class="bg-white rounded-lg p-4 shadow-sm">
        <h2 class="text-xl font-bold text-gray-800 mb-1">{{ trip.title }}</h2>
        <p v-if="trip.description" class="text-gray-600 mb-3">{{ trip.description }}</p>
        <div class="flex items-center gap-2 flex-wrap mb-3">
          <span v-for="tag in tripTags" :key="tag" class="px-2 py-1 text-xs rounded-full" :class="getTagColor(tag)">
            {{ tag }}
          </span>
        </div>
        <div class="flex items-center gap-4 text-sm text-gray-500">
          <span>{{ formatDate(trip.created_date) }}</span>
          <span v-if="trip.due_date">{{ getTimeLeft(trip.due_date) }}</span>
        </div>
      </div>

      <!-- Total -->
      <div class="bg-white rounded-lg p-4 shadow-sm">
        <p class="text-sm text-gray-600 mb-1">Total</p>
        <p class="text-2xl font-bold text-green-600">Rp. {{ formatCurrency(trip.total_amount) }}</p>
      </div>

      <!-- Your Portion Breakdown -->
      <div class="bg-white rounded-lg p-4 shadow-sm">
        <div class="space-y-3">
          <div>
            <p class="text-sm text-gray-600 mb-1">Your Portion</p>
            <p class="text-lg font-semibold text-gray-800">
              Rp. {{ formatCurrency(userPortion) }}
            </p>
          </div>
          <div>
            <p class="text-sm text-gray-600 mb-1">You Paid</p>
            <p class="text-lg font-semibold text-gray-800">
              Rp. {{ formatCurrency(userPaid) }}
            </p>
          </div>
          <div v-if="userDifference !== 0" class="pt-2 border-t border-gray-200">
            <p class="text-sm text-gray-600 mb-1">
              <span v-if="userDifference > 0" class="text-green-600">You Lent</span>
              <span v-else class="text-orange-600">You Borrowed</span>
            </p>
            <p :class="userDifference > 0 ? 'text-green-600' : 'text-orange-600'" class="text-lg font-semibold">
              <span v-if="userDifference > 0">Rp. {{ formatCurrency(userDifference) }}</span>
              <span v-else>Rp. {{ formatCurrency(Math.abs(userDifference)) }}</span>
              <span v-if="userToUserName" class="text-sm font-normal">
                <span v-if="userDifference > 0"> to {{ userToUserName }}</span>
                <span v-else> from {{ userToUserName }}</span>
              </span>
            </p>
          </div>
        </div>
      </div>

      <!-- User Involved -->
      <div class="bg-white rounded-lg p-4 shadow-sm">
        <h3 class="font-semibold text-gray-800 mb-3">User Involved</h3>
        <div class="space-y-3">
          <div v-for="tripUser in tripUsers" :key="tripUser.user_id" class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                {{ tripUser.users.name.charAt(0).toUpperCase() }}
              </div>
              <div class="flex-1">
                <p class="font-medium text-gray-800">{{ tripUser.users.name }}</p>
                <div class="text-xs text-gray-500 mt-1">
                  <p>Portion: Rp. {{ formatCurrency(tripUser.portion_amount || tripUser.amount) }}</p>
                  <p>Paid: Rp. {{ formatCurrency(tripUser.paid_amount || 0) }}</p>
                  <p v-if="getUserDifference(tripUser) !== 0" class="mt-1">
                    <span v-if="getUserDifference(tripUser) > 0" class="text-green-600 font-medium">
                      Lent Rp. {{ formatCurrency(getUserDifference(tripUser)) }}
                      <span v-if="tripUser.to_user?.name"> to {{ tripUser.to_user.name }}</span>
                    </span>
                    <span v-else class="text-orange-600 font-medium">
                      Borrowed Rp. {{ formatCurrency(Math.abs(getUserDifference(tripUser))) }}
                      <span v-if="tripUser.to_user?.name"> from {{ tripUser.to_user.name }}</span>
                    </span>
                  </p>
                </div>
              </div>
            </div>
            <div class="text-right">
              <span v-if="getUserPaymentStatus(tripUser.user_id)"
                :class="getUserPaymentStatus(tripUser.user_id)?.includes('LUNAS') ? 'text-red-600 font-bold' : 'text-gray-500'"
                class="text-sm font-medium">
                {{ getUserPaymentStatus(tripUser.user_id) }}
              </span>
              <span v-else class="text-sm text-gray-500">
                <span v-if="tripUser.user_id === currentUserId">Not Set</span>
                <span v-else>{{ formatCurrency(tripUser.portion_amount || tripUser.amount) }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Payment History -->
      <div class="bg-white rounded-lg p-4 shadow-sm">
        <h3 class="font-semibold text-gray-800 mb-3">History</h3>
        <div v-if="payments.length === 0" class="text-center py-4 text-gray-500 text-sm">
          No payment history yet
        </div>
        <div v-else class="space-y-3">
          <div v-for="payment in payments" :key="payment.id"
            class="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
            <div>
              <p class="text-sm text-gray-800">
                {{ payment.from_user.name }} → {{ payment.to_user.name }}
              </p>
              <p class="text-xs text-gray-500">{{ formatDate(payment.payment_date) }}</p>
            </div>
            <div class="text-right">
              <p :class="payment.from_user_id === currentUserId ? 'text-orange-600' : 'text-green-600'"
                class="font-semibold">
                {{ payment.from_user_id === currentUserId ? '-' : '+' }}Rp. {{ formatCurrency(payment.amount) }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div v-if="isTripLeader" class="space-y-3">
        <button @click="showEditModal = true"
          class="w-full bg-yellow-500 text-white py-3 rounded-lg font-medium hover:bg-yellow-600 transition">
          Edit
        </button>
      </div>
      <div v-else class="space-y-3">
        <button @click="showPayModal = true"
          class="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition">
          Pay
        </button>
      </div>
    </div>

    <!-- Edit Modal -->
    <EditTripModal v-if="showEditModal" :trip="trip" @close="showEditModal = false" @updated="loadTrip" />

    <!-- Pay Modal -->
    <PayModal v-if="showPayModal" :trip="trip" :trip-users="tripUsers" @close="showPayModal = false" @paid="loadTrip" />

    <BottomNav />
  </div>
  <div v-else-if="loading" class="min-h-screen flex items-center justify-center">
    <div class="text-center">
      <p class="text-gray-500">Loading trip details...</p>
    </div>
  </div>
  <div v-else class="min-h-screen flex items-center justify-center">
    <div class="text-center p-4">
      <p v-if="error" class="text-red-600 mb-4">{{ error }}</p>
      <p v-else class="text-gray-500 mb-4">Trip not found</p>
      <button @click="$router.back()" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
        Go Back
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { user } = useAuth()
const { getTripById, getPayments, updateTrip } = useTrips()
const { formatCurrency } = useCurrency()

const trip = ref<any>(null)
const payments = ref<any[]>([])
const showEditModal = ref(false)
const showPayModal = ref(false)
const error = ref('')
const loading = ref(true)

const tripId = route.params.id as string
const currentUserId = computed(() => user.value?.id)

const tripTags = computed(() => {
  return trip.value?.trip_tags?.map((t: any) => t.tag) || []
})

const tripUsers = computed(() => {
  return trip.value?.trip_users || []
})

const isTripLeader = computed(() => {
  return trip.value?.created_by === currentUserId.value
})

const userPortion = computed(() => {
  if (!trip.value || !currentUserId.value) return 0
  const userTrip = tripUsers.value.find((tu: any) => tu.user_id === currentUserId.value)
  return parseFloat(userTrip?.portion_amount || userTrip?.amount || 0)
})

const userPaid = computed(() => {
  if (!trip.value || !currentUserId.value) return 0
  const userTrip = tripUsers.value.find((tu: any) => tu.user_id === currentUserId.value)
  return parseFloat(userTrip?.paid_amount || 0)
})

const userDifference = computed(() => {
  return userPaid.value - userPortion.value
})

const userToUserName = computed(() => {
  if (!trip.value || !currentUserId.value) return null
  const userTrip = tripUsers.value.find((tu: any) => tu.user_id === currentUserId.value)
  return userTrip?.to_user?.name || null
})

const getUserDifference = (tripUser: any) => {
  const portion = parseFloat(tripUser.portion_amount || tripUser.amount || 0)
  const paid = parseFloat(tripUser.paid_amount || 0)
  return paid - portion
}

const getUserPaymentStatus = (userId: string) => {
  // Calculate all payments involving this user in the trip
  const userPayments = payments.value.filter(p =>
    p.from_user_id === userId || p.to_user_id === userId
  )

  if (userPayments.length === 0) return null

  // Calculate net payment for this user
  const totalPaid = userPayments.reduce((sum, p) => {
    if (p.from_user_id === userId) return sum - parseFloat(p.amount) // User paid out
    if (p.to_user_id === userId) return sum + parseFloat(p.amount) // User received
    return sum
  }, 0)

  const userTrip = tripUsers.value.find((tu: any) => tu.user_id === userId)
  const amount = userTrip?.amount || 0

  // If user has paid more than or equal to their amount, show LUNAS
  if (totalPaid >= amount) {
    return `LUNAS`
  }

  // Show remaining amount if partially paid
  if (totalPaid > 0) {
    return `-${formatCurrency(amount - totalPaid)}`
  }

  // Show full amount if not paid
  return `-${formatCurrency(amount)}`
}

const loadTrip = async () => {
  loading.value = true
  error.value = ''
  try {
    const tripData = await getTripById(tripId)
    if (!tripData) {
      error.value = 'Trip not found'
      loading.value = false
      return
    }
    trip.value = tripData
    payments.value = await getPayments(tripId)
  } catch (err: any) {
    console.error('Error loading trip:', err)
    error.value = err.message || 'Failed to load trip'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadTrip()
})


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
