<template>
  <nav class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
    <div class="flex items-center justify-around px-4 py-2">
      <NuxtLink
        to="/profile"
        class="flex flex-col items-center gap-1 p-2 text-gray-600 hover:text-blue-600 transition"
        :class="{ 'text-blue-600': $route.path === '/profile' }"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <span class="text-xs">profile</span>
      </NuxtLink>

      <NuxtLink
        to="/add-trip"
        class="flex items-center justify-center w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition transform hover:scale-105"
      >
        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
      </NuxtLink>

      <NuxtLink
        to="/transaction-history"
        class="flex flex-col items-center gap-1 p-2 text-gray-600 hover:text-blue-600 transition"
        :class="{ 'text-blue-600': $route.path === '/transaction-history' }"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span class="text-xs">history</span>
      </NuxtLink>
    </div>
  </nav>
</template>

