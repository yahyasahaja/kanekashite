<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
    <div class="bg-white rounded-lg max-w-md w-full">
      <div class="border-b border-gray-200 p-4 flex items-center justify-between">
        <h2 class="text-lg font-semibold">Make Payment</h2>
        <button @click="$emit('close')" class="p-2 hover:bg-gray-100 rounded-lg">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="p-4 space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Pay To</label>
          <select
            v-model="form.to_user_id"
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            <option value="">Select user...</option>
            <option
              v-for="tripUser in tripUsers"
              :key="tripUser.user_id"
              :value="tripUser.user_id"
            >
              {{ tripUser.users.name }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Amount</label>
          <input
            :value="formatInput(form.amount)"
            @input="handleAmountInput"
            type="text"
            placeholder="100,000"
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Payment Date</label>
          <input
            v-model="form.payment_date"
            type="date"
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>

        <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
          {{ error }}
        </div>

        <div class="flex gap-3">
          <button
            type="button"
            @click="$emit('close')"
            class="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-medium hover:bg-gray-300 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="loading"
            class="flex-1 bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
          >
            <span v-if="!loading">Pay</span>
            <span v-else>Processing...</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  trip: any
  tripUsers: any[]
}>()

const emit = defineEmits<{
  close: []
  paid: []
}>()

const { user } = useAuth()
const { addPayment } = useTrips()
const { formatCurrency, parseCurrency, formatInput } = useCurrency()

const form = ref({
  to_user_id: '',
  amount: 0,
  payment_date: new Date().toISOString().split('T')[0]
})

const loading = ref(false)
const error = ref('')

const handleAmountInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const cursorPosition = target.selectionStart || 0
  const oldValue = formatInput(form.value.amount)
  form.value.amount = parseCurrency(target.value)

  // Preserve cursor position after formatting
  nextTick(() => {
    const newValue = formatInput(form.value.amount)
    const lengthDiff = newValue.length - oldValue.length
    const newCursorPosition = Math.max(0, Math.min(cursorPosition + lengthDiff, newValue.length))
    target.setSelectionRange(newCursorPosition, newCursorPosition)
  })
}

const handleSubmit = async () => {
  if (!user.value) {
    error.value = 'Not authenticated'
    return
  }

  loading.value = true
  error.value = ''

  try {
    await addPayment({
      trip_id: props.trip.id,
      from_user_id: user.value.id,
      to_user_id: form.value.to_user_id,
      amount: form.value.amount,
      payment_date: form.value.payment_date
    })
    emit('paid')
    emit('close')
  } catch (err: any) {
    error.value = err.message || 'Failed to process payment'
  } finally {
    loading.value = false
  }
}
</script>

