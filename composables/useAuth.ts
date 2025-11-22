import { useSupabaseClient } from '#imports'

export const useAuth = () => {
  const supabase = useSupabaseClient()
  const user = useState('auth-user', () => null as { id: string; name: string } | null)

  const login = async (name: string) => {
    try {
      // Check if user exists
      const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('id, name')
        .eq('name', name)
        .single()

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError
      }

      let userId: string
      let userName: string

      if (existingUser) {
        // User exists, use existing
        userId = existingUser.id
        userName = existingUser.name
      } else {
        // Create new user
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({ name })
          .select('id, name')
          .single()

        if (createError) throw createError
        userId = newUser.id
        userName = newUser.name
      }

      // Store in state and localStorage
      user.value = { id: userId, name: userName }
      if (process.client) {
        localStorage.setItem('kanekashite_user', JSON.stringify({ id: userId, name: userName }))
      }

      return { success: true, user: user.value }
    } catch (error: any) {
      console.error('Login error:', error)
      return { success: false, error: error.message }
    }
  }

  const logout = () => {
    user.value = null
    if (process.client) {
      localStorage.removeItem('kanekashite_user')
    }
  }

  const initAuth = () => {
    if (process.client) {
      const stored = localStorage.getItem('kanekashite_user')
      if (stored) {
        try {
          user.value = JSON.parse(stored)
        } catch (e) {
          console.error('Failed to parse stored user:', e)
          localStorage.removeItem('kanekashite_user')
        }
      }
    }
  }

  const isAuthenticated = computed(() => !!user.value)

  return {
    user: readonly(user),
    login,
    logout,
    initAuth,
    isAuthenticated
  }
}

