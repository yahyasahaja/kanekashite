import { useSupabaseClient } from '#imports'

export const useUsers = () => {
  const supabase = useSupabaseClient()

  const searchUsers = async (searchTerm: string, page: number = 1, limit: number = 5) => {
    const from = (page - 1) * limit
    const to = from + limit - 1

    let query = supabase
      .from('users')
      .select('id, name', { count: 'exact' })
      .order('name', { ascending: true })
      .range(from, to)

    if (searchTerm) {
      query = query.ilike('name', `%${searchTerm}%`)
    }

    const { data, error, count } = await query

    if (error) {
      console.error('Error searching users:', error)
      return { users: [], total: 0 }
    }

    return {
      users: data || [],
      total: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit)
    }
  }

  const getAllUsers = async () => {
    const { data, error } = await supabase
      .from('users')
      .select('id, name')
      .order('name', { ascending: true })

    if (error) {
      console.error('Error fetching users:', error)
      return []
    }

    return data || []
  }

  return {
    searchUsers,
    getAllUsers
  }
}

