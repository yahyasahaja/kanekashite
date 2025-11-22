export default defineNuxtRouteMiddleware((to, from) => {
  const { isAuthenticated } = useAuth()

  // Allow access to login page without authentication
  if (to.path === '/login') {
    // If already authenticated, redirect to home
    if (isAuthenticated.value) {
      return navigateTo('/')
    }
    return
  }

  // Require authentication for all other routes
  if (!isAuthenticated.value) {
    return navigateTo('/login')
  }
})

