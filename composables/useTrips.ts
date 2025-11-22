import { useSupabaseClient } from '#imports'

export const useTrips = () => {
  const supabase = useSupabaseClient()
  const { user } = useAuth()

  const getTrips = async () => {
    if (!user.value) return []

    const { data, error } = await supabase
      .from('trip_users')
      .select(`
        trip_id,
        amount,
        portion_amount,
        paid_amount,
        transaction_type,
        to_user_id,
        trips (
          id,
          title,
          description,
          total_amount,
          created_date,
          due_date,
          created_by,
          transaction_type,
          created_at,
          trip_tags (
            tag
          )
        )
      `)
      .eq('user_id', user.value.id)
      .order('created_at', { foreignTable: 'trips', ascending: false })

    if (error) {
      console.error('Error fetching trips:', error)
      return []
    }

    return data?.map((item: any) => {
      const portion = parseFloat(item.portion_amount || item.amount || 0)
      const paid = parseFloat(item.paid_amount || 0)
      const difference = paid - portion

      return {
        ...item.trips,
        userAmount: portion,
        userPortion: portion,
        userPaid: paid,
        userDifference: difference,
        userTransactionType: item.transaction_type,
        tags: item.trips.trip_tags?.map((t: any) => t.tag) || []
      }
    }) || []
  }

  const getTripById = async (tripId: string) => {
    try {
      // First, get the trip with basic info
      const { data: trip, error: tripError } = await supabase
        .from('trips')
        .select(`
          *,
          trip_tags (
            tag
          )
        `)
        .eq('id', tripId)
        .single()

      if (tripError) {
        console.error('Error fetching trip:', tripError)
        throw tripError
      }

      if (!trip) {
        console.error('Trip not found:', tripId)
        return null
      }

      // Then, get trip_users with related user data
      const { data: tripUsers, error: usersError } = await supabase
        .from('trip_users')
        .select(`
          user_id,
          amount,
          portion_amount,
          paid_amount,
          transaction_type,
          to_user_id,
          users (
            id,
            name
          )
        `)
        .eq('trip_id', tripId)

      if (usersError) {
        console.error('Error fetching trip users:', usersError)
        throw usersError
      }

      // Get to_user data separately if to_user_id exists
      const tripUsersWithToUser = await Promise.all(
        (tripUsers || []).map(async (tu: any) => {
          if (tu.to_user_id) {
            const { data: toUser } = await supabase
              .from('users')
              .select('id, name')
              .eq('id', tu.to_user_id)
              .single()
            return {
              ...tu,
              to_user: toUser || null
            }
          }
          return { ...tu, to_user: null }
        })
      )

      return {
        ...trip,
        trip_users: tripUsersWithToUser
      }
    } catch (error) {
      console.error('Error in getTripById:', error)
      return null
    }
  }

  const getActiveTrips = async () => {
    if (!user.value) return []

    const today = new Date().toISOString().split('T')[0]
    const trips = await getTrips()

    return trips.filter(trip => {
      const dueDate = trip.due_date ? new Date(trip.due_date) : null
      const isDueDatePassed = dueDate ? dueDate < new Date(today) : false

      // Check if fully paid (simplified - would need payment calculation)
      // For now, consider active if due date hasn't passed
      return !isDueDatePassed
    })
  }

  const getBalance = async () => {
    if (!user.value) return { borrowed: 0, lent: 0 }

    // Get all trips with user portions
    const { data: tripUsers, error } = await supabase
      .from('trip_users')
      .select(`
        portion_amount,
        paid_amount,
        transaction_type,
        to_user_id
      `)
      .eq('user_id', user.value.id)

    if (error) {
      console.error('Error fetching balance:', error)
      return { borrowed: 0, lent: 0 }
    }

    let borrowed = 0
    let lent = 0

    // Calculate based on portion vs paid
    tripUsers?.forEach((tu: any) => {
      const portion = parseFloat(tu.portion_amount || 0)
      const paid = parseFloat(tu.paid_amount || 0)
      const difference = paid - portion

      if (difference < 0) {
        // User borrowed (paid less than portion)
        borrowed += Math.abs(difference)
      } else if (difference > 0) {
        // User lent (paid more than portion)
        lent += difference
      }
    })

    // Subtract payments made
    const { data: payments } = await supabase
      .from('payments')
      .select('amount, from_user_id, to_user_id')
      .or(`from_user_id.eq.${user.value.id},to_user_id.eq.${user.value.id}`)

    if (payments) {
      payments.forEach(payment => {
        if (payment.from_user_id === user.value?.id) {
          // User paid someone - reduces what they lent
          lent -= parseFloat(payment.amount)
        } else if (payment.to_user_id === user.value?.id) {
          // User received payment - reduces what they borrowed
          borrowed -= parseFloat(payment.amount)
        }
      })
    }

    return { borrowed: Math.max(0, borrowed), lent: Math.max(0, lent) }
  }

  const createTrip = async (tripData: {
    title: string
    description?: string
    total_amount: number
    created_date: string
    due_date?: string
    transaction_type: 'borrow' | 'lent'
    tags?: string[]
    users: Array<{
      id: string
      amount: number
      portion_amount?: number
      paid_amount?: number
      transaction_type?: 'borrow' | 'lent'
      to_user_id?: string
    }>
  }) => {
    if (!user.value) throw new Error('Not authenticated')

    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .insert({
        title: tripData.title,
        description: tripData.description || null,
        total_amount: tripData.total_amount,
        created_date: tripData.created_date,
        due_date: tripData.due_date || null,
        created_by: user.value.id,
        transaction_type: tripData.transaction_type
      })
      .select()
      .single()

    if (tripError) throw tripError

    // Add tags
    if (tripData.tags && tripData.tags.length > 0) {
      const tagInserts = tripData.tags.map(tag => ({
        trip_id: trip.id,
        tag: tag.trim()
      }))
      await supabase.from('trip_tags').insert(tagInserts)
    }

    // Add users with portion_amount, paid_amount, transaction_type and to_user_id
    const userInserts = tripData.users.map(u => {
      const portion = u.portion_amount ?? u.amount
      const paid = u.paid_amount ?? 0
      const difference = paid - portion
      const transactionType = u.transaction_type || (difference > 0 ? 'lent' : difference < 0 ? 'borrow' : 'borrow')

      return {
        trip_id: trip.id,
        user_id: u.id,
        amount: portion, // Keep for backward compatibility
        portion_amount: portion,
        paid_amount: paid,
        transaction_type: transactionType,
        to_user_id: u.to_user_id || null
      }
    })
    await supabase.from('trip_users').insert(userInserts)

    return trip
  }

  const updateTrip = async (tripId: string, tripData: {
    title?: string
    description?: string
    total_amount?: number
    created_date?: string
    due_date?: string
    transaction_type?: 'borrow' | 'lent'
    tags?: string[]
  }) => {
    const updates: any = {}
    if (tripData.title) updates.title = tripData.title
    if (tripData.description !== undefined) updates.description = tripData.description
    if (tripData.total_amount) updates.total_amount = tripData.total_amount
    if (tripData.created_date) updates.created_date = tripData.created_date
    if (tripData.due_date !== undefined) updates.due_date = tripData.due_date
    if (tripData.transaction_type) updates.transaction_type = tripData.transaction_type

    const { data, error } = await supabase
      .from('trips')
      .update(updates)
      .eq('id', tripId)
      .select()
      .single()

    if (error) throw error

    // Update tags if provided
    if (tripData.tags) {
      // Delete existing tags
      await supabase.from('trip_tags').delete().eq('trip_id', tripId)
      // Insert new tags
      if (tripData.tags.length > 0) {
        const tagInserts = tripData.tags.map(tag => ({
          trip_id: tripId,
          tag: tag.trim()
        }))
        await supabase.from('trip_tags').insert(tagInserts)
      }
    }

    return data
  }

  const addPayment = async (paymentData: {
    trip_id: string
    from_user_id: string
    to_user_id: string
    amount: number
    payment_date: string
  }) => {
    const { data, error } = await supabase
      .from('payments')
      .insert(paymentData)
      .select()
      .single()

    if (error) throw error
    return data
  }

  const getPayments = async (tripId: string) => {
    const { data, error } = await supabase
      .from('payments')
      .select(`
        *,
        from_user:users!payments_from_user_id_fkey(id, name),
        to_user:users!payments_to_user_id_fkey(id, name)
      `)
      .eq('trip_id', tripId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching payments:', error)
      return []
    }

    return data || []
  }

  return {
    getTrips,
    getTripById,
    getActiveTrips,
    getBalance,
    createTrip,
    updateTrip,
    addPayment,
    getPayments
  }
}

