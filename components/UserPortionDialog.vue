<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
    <div class="bg-white rounded-lg max-w-md w-full">
      <div class="border-b border-gray-200 p-4 flex items-center justify-between">
        <h2 class="text-lg font-semibold">{{ isSelf ? 'Your Portion' : `Portion for ${user?.name || 'User'}` }}</h2>
        <button @click="$emit('close')" class="p-2 hover:bg-gray-100 rounded-lg">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="p-4 space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Portion Amount</label>
          <p class="text-xs text-gray-500 mb-2">How much this user should pay</p>
          <input
            :value="formatInput(form.portion_amount)"
            @input="handlePortionInput"
            type="text"
            placeholder="100,000"
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Paid Amount</label>
          <p class="text-xs text-gray-500 mb-2">How much this user actually paid</p>
          <input
            :value="formatInput(form.paid_amount)"
            @input="handlePaidInput"
            type="text"
            placeholder="0"
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>

        <!-- Show calculated difference -->
        <div v-if="difference !== 0" class="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p class="text-sm font-medium text-gray-800 mb-1">
            <span v-if="difference > 0" class="text-green-600">
              This user lent: Rp. {{ formatCurrency(difference) }}
            </span>
            <span v-else class="text-orange-600">
              This user borrowed: Rp. {{ formatCurrency(Math.abs(difference)) }}
            </span>
          </p>
          <p class="text-xs text-gray-500">Select who they borrowed from or lent to:</p>
        </div>

        <div v-if="difference !== 0 && availableUsers.length > 0">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            {{ difference > 0 ? 'Lent To' : 'Borrowed From' }}
          </label>
          <select
            v-model="form.to_user_id"
            :required="difference !== 0"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            <option value="">Select user...</option>
            <option
              v-for="u in availableUsers"
              :key="u.id"
              :value="u.id"
            >
              {{ u.name }}
            </option>
          </select>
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
            class="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
          >
            <span v-if="!loading">Save</span>
            <span v-else>Saving...</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  user?: { id: string; name: string } | null
  isSelf?: boolean
  availableUsers?: Array<{ id: string; name: string }>
  initialPortionAmount?: number
  initialPaidAmount?: number
  initialToUserId?: string
  totalAmount?: number
  remainingPortion?: number
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save', data: { portion_amount: number; paid_amount: number; to_user_id?: string }): void
}>()

const form = ref({
  portion_amount: props.initialPortionAmount || 0,
  paid_amount: props.initialPaidAmount || 0,
  to_user_id: props.initialToUserId || ''
})

const loading = ref(false)
const error = ref('')
const { formatCurrency, parseCurrency, formatInput } = useCurrency()

const difference = computed(() => {
  return (form.value.paid_amount || 0) - (form.value.portion_amount || 0)
})

const handlePortionInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const cursorPosition = target.selectionStart || 0
  const oldValue = formatInput(form.value.portion_amount)
  form.value.portion_amount = parseCurrency(target.value)

  // Preserve cursor position after formatting
  nextTick(() => {
    const newValue = formatInput(form.value.portion_amount)
    const lengthDiff = newValue.length - oldValue.length
    const newCursorPosition = Math.max(0, Math.min(cursorPosition + lengthDiff, newValue.length))
    target.setSelectionRange(newCursorPosition, newCursorPosition)
  })
}

const handlePaidInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const cursorPosition = target.selectionStart || 0
  const oldValue = formatInput(form.value.paid_amount)
  form.value.paid_amount = parseCurrency(target.value)

  // Preserve cursor position after formatting
  nextTick(() => {
    const newValue = formatInput(form.value.paid_amount)
    const lengthDiff = newValue.length - oldValue.length
    const newCursorPosition = Math.max(0, Math.min(cursorPosition + lengthDiff, newValue.length))
    target.setSelectionRange(newCursorPosition, newCursorPosition)
  })
}

const handleSubmit = () => {
  if (form.value.portion_amount < 0) {
    error.value = 'Portion amount must be greater than or equal to 0'
    return
  }

  if (form.value.paid_amount < 0) {
    error.value = 'Paid amount must be greater than or equal to 0'
    return
  }

  if (difference.value !== 0 && !form.value.to_user_id) {
    error.value = `Please select who this user ${difference.value > 0 ? 'lent to' : 'borrowed from'}`
    return
  }

  emit('save', {
    portion_amount: form.value.portion_amount,
    paid_amount: form.value.paid_amount,
    to_user_id: difference.value !== 0 ? form.value.to_user_id : undefined
  })
}
</script>

