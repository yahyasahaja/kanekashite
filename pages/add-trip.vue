<template>
  <div class="min-h-screen bg-gray-50 pb-20">
    <div class="bg-white shadow-sm sticky top-0 z-10">
      <div class="flex items-center justify-between p-4">
        <button @click="$router.back()" class="p-2 hover:bg-gray-100 rounded-lg">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-semibold">Add Trip</h1>
        <div class="w-10"></div>
      </div>
    </div>

    <form @submit.prevent="handleSubmit" class="p-4 space-y-6">
      <!-- Total Transaction (MUST BE FIRST) -->
      <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border-2 border-dashed border-blue-200">
        <label class="block text-sm font-medium text-gray-700 mb-2">Total Transaction *</label>
        <input
          :value="formatInput(form.total_amount)"
          @input="handleTotalAmountInput"
          type="text"
          placeholder="300,000"
          required
          :disabled="hasUsers"
          class="w-full text-2xl font-bold text-green-600 bg-transparent border-none outline-none disabled:opacity-50"
        />
        <p v-if="hasUsers" class="text-xs text-gray-500 mt-1">Total amount cannot be changed after adding users</p>
      </div>

      <!-- Title -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Title</label>
        <input
          v-model="form.title"
          type="text"
          placeholder="Title"
          required
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>

      <!-- Description -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
        <textarea
          v-model="form.description"
          placeholder="Description"
          rows="3"
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>

      <!-- Tags -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Tags</label>
        <div class="flex flex-wrap gap-2 mb-2">
          <span
            v-for="(tag, index) in form.tags"
            :key="index"
            class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm flex items-center gap-2"
          >
            {{ tag }}
            <button
              type="button"
              @click="removeTag(index)"
              class="hover:text-blue-600"
            >
              ×
            </button>
          </span>
        </div>
        <input
          v-model="tagInput"
          type="text"
          placeholder="Tags"
          @keydown.enter.prevent="addTag"
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>

      <!-- User Involved -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">User Involved</label>
        <div v-if="!form.total_amount || form.total_amount <= 0" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-800 text-sm">
          Please set the total transaction amount first before adding users.
        </div>
        <div v-else class="space-y-3 mb-3">
          <!-- Other Users -->
          <div
            v-for="userPortion in otherUserPortions"
            :key="userPortion.user_id"
            class="bg-gray-50 rounded-lg p-3"
          >
            <div class="flex items-center justify-between gap-3 mb-2">
              <div class="flex items-center gap-3 flex-1">
                <div class="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                  {{ userPortion.user_name.charAt(0).toUpperCase() }}
                </div>
                <div class="flex-1">
                  <span class="font-medium text-gray-800">{{ userPortion.user_name }}</span>
                  <div class="text-xs text-gray-500 mt-1">
                    Portion: Rp. {{ formatCurrency(userPortion.portion_amount) }} |
                    Paid: Rp. {{ formatCurrency(userPortion.paid_amount) }}
                  </div>
                  <div v-if="userPortion.difference !== 0" class="text-xs mt-1">
                    <span v-if="userPortion.difference > 0" class="text-green-600 font-medium">
                      Lent Rp. {{ formatCurrency(userPortion.difference) }}
                      <span v-if="userPortion.to_user_name"> to {{ userPortion.to_user_name }}</span>
                    </span>
                    <span v-else class="text-orange-600 font-medium">
                      Borrowed Rp. {{ formatCurrency(Math.abs(userPortion.difference)) }}
                      <span v-if="userPortion.to_user_name"> from {{ userPortion.to_user_name }}</span>
                    </span>
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  @click="editUserPortion(userPortion)"
                  class="p-1 hover:bg-blue-100 rounded text-blue-600"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  type="button"
                  @click="removeUserPortion(userPortion.user_id)"
                  class="p-1 hover:bg-red-100 rounded text-red-600"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Self User -->
          <div
            v-if="selfPortion"
            class="bg-blue-50 rounded-lg p-3"
          >
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-3 flex-1">
                <div class="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium">
                  {{ user?.name?.charAt(0).toUpperCase() || 'U' }}
                </div>
                <div class="flex-1">
                  <span class="font-medium text-gray-800">You</span>
                  <div class="text-xs text-gray-500 mt-1">
                    Portion: Rp. {{ formatCurrency(selfPortion.portion_amount) }} |
                    Paid: Rp. {{ formatCurrency(selfPortion.paid_amount) }}
                  </div>
                  <div v-if="selfPortion.difference !== 0" class="text-xs mt-1">
                    <span v-if="selfPortion.difference > 0" class="text-green-600 font-medium">
                      Lent Rp. {{ formatCurrency(selfPortion.difference) }}
                      <span v-if="selfPortion.to_user_name"> to {{ selfPortion.to_user_name }}</span>
                    </span>
                    <span v-else class="text-orange-600 font-medium">
                      Borrowed Rp. {{ formatCurrency(Math.abs(selfPortion.difference)) }}
                      <span v-if="selfPortion.to_user_name"> from {{ selfPortion.to_user_name }}</span>
                    </span>
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  @click="editSelfPortion"
                  class="p-1 hover:bg-blue-100 rounded text-blue-600"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Summary -->
          <div class="bg-white border-2 border-dashed border-gray-300 rounded-lg p-3">
            <div class="text-sm space-y-1">
              <div class="flex justify-between">
                <span class="text-gray-600">Total Portion:</span>
                <span class="font-medium">Rp. {{ formatCurrency(totalPortion) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Total Paid:</span>
                <span class="font-medium">Rp. {{ formatCurrency(totalPaid) }}</span>
              </div>
              <div class="flex justify-between border-t border-gray-200 pt-1 mt-1">
                <span class="text-gray-600">Remaining:</span>
                <span :class="remainingAmount >= 0 ? 'text-green-600' : 'text-red-600'" class="font-medium">
                  Rp. {{ formatCurrency(Math.abs(remainingAmount)) }}
                  <span v-if="remainingAmount < 0"> (overpaid)</span>
                  <span v-else-if="remainingAmount > 0"> (unpaid)</span>
                  <span v-else> ✓</span>
                </span>
              </div>
            </div>
          </div>

          <!-- Add User Button -->
          <button
            v-if="!showUserSearch && !selfPortion"
            type="button"
            @click="editSelfPortion"
            class="w-full px-4 py-3 border-2 border-dashed border-blue-300 rounded-lg text-blue-600 hover:border-blue-500 hover:bg-blue-50 transition font-medium"
          >
            + Add Your Portion
          </button>

          <!-- Add Other User Button -->
          <button
            v-if="!showUserSearch"
            type="button"
            @click="showUserSearch = true"
            class="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-500 transition"
          >
            + Add User
          </button>
        </div>

        <!-- User Search Dropdown -->
        <UserSearchDropdown
          v-if="showUserSearch"
          @select="handleUserSelect"
          :exclude-ids="otherUserPortions.map(u => u.user_id)"
        />
      </div>

      <!-- Dates -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Created</label>
          <div class="flex items-center gap-2">
            <input
              type="checkbox"
              v-model="useToday"
              @change="updateCreatedDate"
              class="w-4 h-4 text-blue-600 rounded"
            />
            <span class="text-sm text-gray-600">Today</span>
          </div>
          <input
            v-model="form.created_date"
            type="date"
            required
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none mt-2"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Due</label>
          <input
            v-model="form.due_date"
            type="date"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>

      <!-- Save Button -->
      <button
        type="submit"
        :disabled="loading || !selfPortion || remainingAmount !== 0"
        class="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span v-if="!loading">Save</span>
        <span v-else>Saving...</span>
      </button>
      <p v-if="remainingAmount !== 0" class="text-sm text-center text-red-600">
        Total portion ({{ formatCurrency(totalPortion) }}) must equal total amount ({{ formatCurrency(form.total_amount) }})
      </p>
    </form>

    <!-- User Portion Dialog -->
    <UserPortionDialog
      v-if="showPortionDialog"
      :user="selectedUser"
      :is-self="isEditingSelf"
      :available-users="allAvailableUsers"
      :initial-portion-amount="editingPortion?.portion_amount"
      :initial-paid-amount="editingPortion?.paid_amount"
      :initial-to-user-id="editingPortion?.to_user_id"
      :total-amount="form.total_amount"
      :remaining-portion="remainingPortionForUser"
      @close="closePortionDialog"
      @save="handlePortionSave"
    />

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
const { user } = useAuth()
const { createTrip } = useTrips()
const { getAllUsers } = useUsers()
const { formatCurrency, parseCurrency, formatInput } = useCurrency()
const router = useRouter()

const form = ref({
  title: '',
  description: '',
  tags: [] as string[],
  total_amount: 0,
  created_date: new Date().toISOString().split('T')[0],
  due_date: ''
})

const otherUserPortions = ref<Array<{
  user_id: string
  user_name: string
  portion_amount: number
  paid_amount: number
  to_user_id?: string
  to_user_name?: string
  difference: number
}>>([])

const selfPortion = ref<{
  portion_amount: number
  paid_amount: number
  to_user_id?: string
  to_user_name?: string
  difference: number
} | null>(null)

const tagInput = ref('')
const useToday = ref(true)
const showUserSearch = ref(false)
const showPortionDialog = ref(false)
const selectedUser = ref<{ id: string; name: string } | null>(null)
const isEditingSelf = ref(false)
const editingPortion = ref<any>(null)
const allAvailableUsers = ref<Array<{ id: string; name: string }>>([])
const loading = ref(false)
const error = ref('')

const hasUsers = computed(() => {
  return otherUserPortions.value.length > 0 || selfPortion.value !== null
})

const totalPortion = computed(() => {
  const other = otherUserPortions.value.reduce((sum, u) => sum + (u.portion_amount || 0), 0)
  const self = selfPortion.value?.portion_amount || 0
  return other + self
})

const totalPaid = computed(() => {
  const other = otherUserPortions.value.reduce((sum, u) => sum + (u.paid_amount || 0), 0)
  const self = selfPortion.value?.paid_amount || 0
  return other + self
})

const remainingAmount = computed(() => {
  return form.value.total_amount - totalPortion.value
})

const remainingPortionForUser = computed(() => {
  return form.value.total_amount - totalPortion.value
})

const addTag = () => {
  const tag = tagInput.value.trim()
  if (tag && !form.value.tags.includes(tag)) {
    form.value.tags.push(tag)
    tagInput.value = ''
  }
}

const removeTag = (index: number) => {
  form.value.tags.splice(index, 1)
}

const handleUserSelect = async (selectedUserData: { id: string; name: string }) => {
  selectedUser.value = selectedUserData
  showUserSearch.value = false
  isEditingSelf.value = false

  // Load all users for the "to who" dropdown
  // Include all users except the one being edited
  const users = await getAllUsers()
  const tripUserIds = new Set([
    ...otherUserPortions.value.map(u => u.user_id),
    ...(selfPortion.value && user.value?.id ? [user.value.id] : [])
  ])

  // Include all users in the trip, plus allow selecting any user from the database
  allAvailableUsers.value = users.filter(u =>
    u.id !== selectedUserData.id // Don't include the user being edited
  )

  editingPortion.value = null
  showPortionDialog.value = true
}

const editUserPortion = async (userPortion: any) => {
  selectedUser.value = { id: userPortion.user_id, name: userPortion.user_name }
  isEditingSelf.value = false

  // Load all users for the "to who" dropdown
  // Include all users except the one being edited
  const users = await getAllUsers()

  allAvailableUsers.value = users.filter(u =>
    u.id !== userPortion.user_id // Don't include the user being edited
  )

  editingPortion.value = userPortion
  showPortionDialog.value = true
}

const editSelfPortion = async () => {
  selectedUser.value = null
  isEditingSelf.value = true

  // Load all users for the "to who" dropdown
  // Include all users except self
  const users = await getAllUsers()

  allAvailableUsers.value = users.filter(u =>
    u.id !== user.value?.id // Don't include self
  )

  editingPortion.value = selfPortion.value
  showPortionDialog.value = true
}

const closePortionDialog = () => {
  showPortionDialog.value = false
  selectedUser.value = null
  editingPortion.value = null
  isEditingSelf.value = false
}

const handlePortionSave = (data: { portion_amount: number; paid_amount: number; to_user_id?: string }) => {
  const difference = data.paid_amount - data.portion_amount
  const toUser = allAvailableUsers.value.find(u => u.id === data.to_user_id)

  if (isEditingSelf.value) {
    // Update self portion
    selfPortion.value = {
      portion_amount: data.portion_amount,
      paid_amount: data.paid_amount,
      to_user_id: difference !== 0 ? data.to_user_id : undefined,
      to_user_name: toUser?.name,
      difference
    }
  } else if (selectedUser.value) {
    // Update or add other user portion
    const existingIndex = otherUserPortions.value.findIndex(u => u.user_id === selectedUser.value!.id)

    const userPortionData = {
      user_id: selectedUser.value.id,
      user_name: selectedUser.value.name,
      portion_amount: data.portion_amount,
      paid_amount: data.paid_amount,
      to_user_id: difference !== 0 ? data.to_user_id : undefined,
      to_user_name: toUser?.name,
      difference
    }

    if (existingIndex >= 0) {
      otherUserPortions.value[existingIndex] = userPortionData
    } else {
      otherUserPortions.value.push(userPortionData)
    }
  }

  closePortionDialog()
}

const removeUserPortion = (userId: string) => {
  otherUserPortions.value = otherUserPortions.value.filter(u => u.user_id !== userId)
}

const updateCreatedDate = () => {
  if (useToday.value) {
    form.value.created_date = new Date().toISOString().split('T')[0]
  }
}

const handleSubmit = async () => {
  if (!user.value) {
    error.value = 'Not authenticated'
    return
  }

  if (!selfPortion.value) {
    error.value = 'Please add your portion'
    return
  }

  if (form.value.total_amount <= 0) {
    error.value = 'Total amount must be greater than 0'
    return
  }

  if (remainingAmount.value !== 0) {
    error.value = `Total portion (${formatCurrency(totalPortion.value)}) must equal total amount (${formatCurrency(form.value.total_amount)})`
    return
  }

  loading.value = true
  error.value = ''

  try {
    // Prepare users array with portion and paid amounts
    const usersWithAmounts = [
      ...otherUserPortions.value.map(u => ({
        id: u.user_id,
        portion_amount: u.portion_amount,
        paid_amount: u.paid_amount,
        transaction_type: u.difference > 0 ? 'lent' as const : u.difference < 0 ? 'borrow' as const : 'borrow' as const,
        to_user_id: u.to_user_id
      })),
      {
        id: user.value.id,
        portion_amount: selfPortion.value.portion_amount,
        paid_amount: selfPortion.value.paid_amount,
        transaction_type: selfPortion.value.difference > 0 ? 'lent' as const : selfPortion.value.difference < 0 ? 'borrow' as const : 'borrow' as const,
        to_user_id: selfPortion.value.to_user_id
      }
    ]

    // Determine trip transaction type (use the most common one, or default to borrow)
    const transactionTypes = usersWithAmounts.map(u => u.transaction_type)
    const tripTransactionType = transactionTypes.filter(t => t === 'borrow').length >= transactionTypes.length / 2
      ? 'borrow'
      : 'lent'

    const trip = await createTrip({
      title: form.value.title,
      description: form.value.description || undefined,
      total_amount: form.value.total_amount,
      created_date: form.value.created_date,
      due_date: form.value.due_date || undefined,
      transaction_type: tripTransactionType,
      tags: form.value.tags,
      users: usersWithAmounts.map(u => ({
        id: u.id,
        amount: u.portion_amount,
        portion_amount: u.portion_amount,
        paid_amount: u.paid_amount,
        transaction_type: u.transaction_type,
        to_user_id: u.to_user_id
      }))
    })

    router.push(`/trip/${trip.id}`)
  } catch (err: any) {
    error.value = err.message || 'Failed to create trip'
  } finally {
    loading.value = false
  }
}

const handleTotalAmountInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const cursorPosition = target.selectionStart || 0
  const oldValue = formatInput(form.value.total_amount)
  const parsed = parseCurrency(target.value)
  form.value.total_amount = parsed

  // Preserve cursor position after formatting
  nextTick(() => {
    const newValue = formatInput(form.value.total_amount)
    const lengthDiff = newValue.length - oldValue.length
    const newCursorPosition = Math.max(0, Math.min(cursorPosition + lengthDiff, newValue.length))
    target.setSelectionRange(newCursorPosition, newCursorPosition)
  })
}
</script>
