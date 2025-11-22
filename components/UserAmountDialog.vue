<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
    <div class="bg-white rounded-lg max-w-md w-full">
      <div class="border-b border-gray-200 p-4 flex items-center justify-between">
        <h2 class="text-lg font-semibold">{{ isSelf ? 'Your Amount' : `Amount for ${user?.name || 'User'}` }}</h2>
        <button @click="$emit('close')" class="p-2 hover:bg-gray-100 rounded-lg">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="p-4 space-y-4">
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
          <label class="block text-sm font-medium text-gray-700 mb-2">Transaction Type</label>
          <div class="grid grid-cols-2 gap-4">
            <button
              type="button"
              @click="form.transaction_type = 'borrow'"
              :class="[
                'py-2 rounded-lg font-medium transition',
                form.transaction_type === 'borrow'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              ]"
            >
              Borrow
            </button>
            <button
              type="button"
              @click="form.transaction_type = 'lent'"
              :class="[
                'py-2 rounded-lg font-medium transition',
                form.transaction_type === 'lent'
                  ? 'bg-yellow-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              ]"
            >
              Lent
            </button>
          </div>
        </div>

        <div v-if="!isSelf && availableUsers.length > 0">
          <label class="block text-sm font-medium text-gray-700 mb-2">To Who</label>
          <select
            v-model="form.to_user_id"
            required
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
  initialAmount?: number
  initialTransactionType?: 'borrow' | 'lent'
  initialToUserId?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save', data: { amount: number; transaction_type: 'borrow' | 'lent'; to_user_id?: string }): void
}>()

const { formatCurrency, parseCurrency, formatInput } = useCurrency()

const form = ref({
  amount: props.initialAmount || 0,
  transaction_type: props.initialTransactionType || 'borrow' as 'borrow' | 'lent',
  to_user_id: props.initialToUserId || ''
})

const loading = ref(false)
const error = ref('')

const handleAmountInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  form.value.amount = parseCurrency(target.value)
}

const handleSubmit = () => {
  if (form.value.amount <= 0) {
    error.value = 'Amount must be greater than 0'
    return
  }

  if (!props.isSelf && !form.value.to_user_id) {
    error.value = 'Please select a user'
    return
  }

  emit('save', {
    amount: form.value.amount,
    transaction_type: form.value.transaction_type,
    to_user_id: props.isSelf ? undefined : form.value.to_user_id
  })
}
</script>

