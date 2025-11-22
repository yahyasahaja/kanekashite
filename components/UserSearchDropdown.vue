<template>
  <div class="relative">
    <button
      type="button"
      @click="showDropdown = !showDropdown"
      class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-left flex items-center justify-between bg-white"
    >
      <span class="text-gray-500">Select User...</span>
      <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <div
      v-if="showDropdown"
      class="absolute z-50 w-full mt-2 bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-hidden"
    >
      <div class="p-2 border-b border-gray-200">
        <input
          v-model="searchTerm"
          type="text"
          placeholder="Search by name..."
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          @input="handleSearch"
        />
      </div>
      <div class="overflow-y-auto max-h-48">
        <div v-if="loading" class="p-4 text-center text-gray-500">
          Loading...
        </div>
        <div v-else-if="users.length === 0" class="p-4 text-center text-gray-500">
          No users found
        </div>
        <button
          v-for="user in users"
          :key="user.id"
          type="button"
          @click="selectUser(user)"
          class="w-full px-4 py-3 hover:bg-gray-50 flex items-center gap-3 text-left"
        >
          <div class="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
            {{ user.name.charAt(0).toUpperCase() }}
          </div>
          <span class="text-gray-800">{{ user.name }}</span>
        </button>
        <div v-if="hasMore" class="p-2 border-t border-gray-200">
          <button
            type="button"
            @click="loadMore"
            class="w-full text-center text-blue-600 hover:text-blue-700 text-sm py-2"
          >
            Load more
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  excludeIds?: string[]
}>()

const emit = defineEmits<{
  (e: 'select', user: { id: string; name: string }): void
}>()

const { searchUsers } = useUsers()

const showDropdown = ref(false)
const searchTerm = ref('')
const users = ref<Array<{ id: string; name: string }>>([])
const loading = ref(false)
const currentPage = ref(1)
const hasMore = ref(false)
const searchTimeout = ref<NodeJS.Timeout | null>(null)

const handleSearch = () => {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value)
  }
  searchTimeout.value = setTimeout(() => {
    currentPage.value = 1
    loadUsers()
  }, 300)
}

const loadUsers = async () => {
  loading.value = true
  try {
    const result = await searchUsers(searchTerm.value, currentPage.value, 5)
    const filtered = result.users.filter(u => !props.excludeIds?.includes(u.id))

    if (currentPage.value === 1) {
      users.value = filtered
    } else {
      users.value = [...users.value, ...filtered]
    }

    hasMore.value = result.page < result.totalPages
  } catch (error) {
    console.error('Error loading users:', error)
  } finally {
    loading.value = false
  }
}

const loadMore = () => {
  currentPage.value++
  loadUsers()
}

const selectUser = (user: { id: string; name: string }) => {
  emit('select', user)
  showDropdown.value = false
  searchTerm.value = ''
  currentPage.value = 1
}

watch(showDropdown, (show) => {
  if (show) {
    loadUsers()
  }
})

onMounted(() => {
  // Close dropdown when clicking outside
  const handleClickOutside = (event: MouseEvent) => {
    const target = event.target as HTMLElement
    if (!target.closest('.relative')) {
      showDropdown.value = false
    }
  }
  document.addEventListener('click', handleClickOutside)
  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
  })
})
</script>

