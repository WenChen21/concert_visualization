import { createClient } from './supabase'

// Database result types
interface DbInteraction {
  id: number
  interaction_type: 'VIEW' | 'CLICK' | 'TICKET_PURCHASE' | 'MERCH_PURCHASE' | 'STREAM' | 'SOCIAL_ENGAGEMENT'
  amount: number | null
  timestamp?: string
}

interface DbConcert {
  id: number
  date: string
  venue?: string | null
  city?: string | null
  country?: string | null
  total_tickets: number
  tickets_sold: number
}

interface DbConversion {
  id: number
  converted_to_purchase: boolean | number
}

interface DbUser {
  first_name: string | null
  last_name: string | null
  username: string | null
  email: string | null
}

interface DbAttribution {
  user_id: number
  attribution_score: number
  total_interactions: number
  view_count: number
  click_count: number
  ticket_purchase_count: number
  merch_purchase_count: number
  social_engagement_count: number
  stream_count: number
  total_spent: number
  first_interaction: string
  last_interaction: string
  users: DbUser | DbUser[] | null
}

interface DbArtist {
  id: number
  name: string
  genre: string | null
  social_media_handle: string | null
  concerts?: DbConcert[]
  interactions?: DbInteraction[]
  conversions?: DbConversion[]
}

export interface TopFan {
  userId: number
  userName: string
  userEmail: string
  attributionScore: number
  totalInteractions: number
  viewCount: number
  clickCount: number
  ticketPurchaseCount: number
  merchPurchaseCount: number
  socialEngagementCount: number
  streamCount: number
  totalSpent: number
  firstInteraction: string
  lastInteraction: string
}

export interface ArtistAnalytics {
  id: number
  name: string
  genre: string | null
  totalRevenue: number
  totalTicketsSold: number
  totalTicketsAvailable: number
  conversionRate: number
  averageTicketPrice: number
  upcomingConcerts: number
  totalInteractions: number
  totalViews: number
  totalClicks: number
  totalPurchases: number
  totalMerchPurchases: number
  totalStreams: number
  totalSocialEngagements: number
  viewToClickRate: number
  clickToPurchaseRate: number
  merchRevenue: number
  averageMerchPrice: number
  socialMediaHandle: string | null
}

export interface DashboardMetrics {
  totalRevenue: number
  totalTicketsSold: number
  averageConversionRate: number
  totalArtists: number
  totalConcerts: number
  totalUsers: number
  revenueGrowth: number
  ticketSalesGrowth: number
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const supabase = await createClient()

  // Get total revenue from ticket sales
  const { data: ticketPurchases } = await supabase
    .from('interactions')
    .select('amount')
    .eq('interaction_type', 'TICKET_PURCHASE')

  const totalRevenue = ticketPurchases?.reduce((sum, item) => sum + (Number(item.amount) || 0), 0) || 0
  const totalTicketsSold = ticketPurchases?.length || 0

  // Get counts
  const [artistsResult, concertsResult, usersResult] = await Promise.all([
    supabase.from('artists').select('id', { count: 'exact', head: true }),
    supabase.from('concerts').select('id', { count: 'exact', head: true }),
    supabase.from('users').select('id', { count: 'exact', head: true }),
  ])

  // Calculate growth (comparing last 30 days vs previous 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const sixtyDaysAgo = new Date()
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60)

  const [recentResult, previousResult] = await Promise.all([
    supabase
      .from('interactions')
      .select('amount')
      .eq('interaction_type', 'TICKET_PURCHASE')
      .gte('timestamp', thirtyDaysAgo.toISOString()),
    supabase
      .from('interactions')
      .select('amount')
      .eq('interaction_type', 'TICKET_PURCHASE')
      .gte('timestamp', sixtyDaysAgo.toISOString())
      .lt('timestamp', thirtyDaysAgo.toISOString()),
  ])

  const recentRevenue = recentResult.data?.reduce((sum, item) => sum + (Number(item.amount) || 0), 0) || 0
  const previousRevenue = previousResult.data?.reduce((sum, item) => sum + (Number(item.amount) || 0), 0) || 0

  const revenueGrowth = previousRevenue > 0 
    ? ((recentRevenue - previousRevenue) / previousRevenue) * 100 
    : 0

  // Calculate average conversion rate
  const { data: conversions } = await supabase
    .from('conversions')
    .select('converted_to_purchase')

  const avgConversion = conversions?.reduce((sum, c) => sum + (c.converted_to_purchase || 0), 0) || 0
  const avgConversionRate = conversions && conversions.length > 0 
    ? (avgConversion / conversions.length) * 100 
    : 0

  return {
    totalRevenue,
    totalTicketsSold,
    averageConversionRate: avgConversionRate,
    totalArtists: artistsResult.count || 0,
    totalConcerts: concertsResult.count || 0,
    totalUsers: usersResult.count || 0,
    revenueGrowth,
    ticketSalesGrowth: 0,
  }
}

export async function getTopArtistsAnalytics(limit: number = 10): Promise<ArtistAnalytics[]> {
  const supabase = await createClient()
  
  // Get all artists with their related data
  const { data: artists } = await supabase
    .from('artists')
    .select(`
      id,
      name,
      genre,
      social_media_handle,
      concerts (
        id,
        date,
        total_tickets,
        tickets_sold
      ),
      interactions (
        id,
        interaction_type,
        amount
      ),
      conversions (
        id,
        converted_to_purchase
      )
    `)

  if (!artists) return []

  const artistAnalytics: ArtistAnalytics[] = artists.map((artist: DbArtist) => {
    // Calculate revenue
    const ticketPurchases = artist.interactions?.filter(
      (i: DbInteraction) => i.interaction_type === 'TICKET_PURCHASE'
    ) || []
    const revenue = ticketPurchases.reduce((sum: number, i: DbInteraction) => sum + (Number(i.amount) || 0), 0)
    const ticketsSold = ticketPurchases.length
    console.log(ticketPurchases)
    // Calculate total tickets available
    const totalTickets = artist.concerts?.reduce(
      (sum: number, c: DbConcert) => sum + (c.total_tickets || 0),
      0
    ) || 0

    // Calculate average ticket price
    const avgTicketPrice = ticketsSold > 0 ? revenue / ticketsSold : 0

    // Count upcoming concerts
    const now = new Date()
    const upcomingConcerts = artist.concerts?.filter(
      (c: DbConcert) => new Date(c.date) > now
    ).length || 0

    // Interaction metrics - ALL 6 TYPES
    const interactions = artist.interactions || []
    const views = interactions.filter((i: DbInteraction) => i.interaction_type === 'VIEW').length
    const clicks = interactions.filter((i: DbInteraction) => i.interaction_type === 'CLICK').length
    const purchases = ticketsSold
    const merchPurchases = interactions.filter((i: DbInteraction) => i.interaction_type === 'MERCH_PURCHASE')
    const streams = interactions.filter((i: DbInteraction) => i.interaction_type === 'STREAM').length
    const socialEngagements = interactions.filter((i: DbInteraction) => i.interaction_type === 'SOCIAL_ENGAGEMENT').length

    // Calculate merch revenue
    const merchRevenue = merchPurchases.reduce((sum: number, i: DbInteraction) => sum + (Number(i.amount) || 0), 0)
    const averageMerchPrice = merchPurchases.length > 0 ? merchRevenue / merchPurchases.length : 0

    // Conversion rates
    const viewToClickRate = views > 0 ? (clicks / views) * 100 : 0
    const clickToPurchaseRate = clicks > 0 ? (purchases / clicks) * 100 : 0
    const overallConversionRate = views > 0 ? (purchases / views) * 100 : 0

    return {
      id: artist.id,
      name: artist.name,
      genre: artist.genre,
      totalRevenue: revenue,
      totalTicketsSold: ticketsSold,
      totalTicketsAvailable: totalTickets,
      conversionRate: overallConversionRate,
      averageTicketPrice: avgTicketPrice,
      upcomingConcerts,
      totalInteractions: interactions.length,
      totalViews: views,
      totalClicks: clicks,
      totalPurchases: purchases,
      totalMerchPurchases: merchPurchases.length,
      totalStreams: streams,
      totalSocialEngagements: socialEngagements,
      viewToClickRate,
      clickToPurchaseRate,
      merchRevenue,
      averageMerchPrice,
      socialMediaHandle: artist.social_media_handle,
    }
  })

  // Sort by revenue and return top artists
  return artistAnalytics
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
    .slice(0, limit)
}

export interface ArtistDetailedAnalytics extends ArtistAnalytics {
  concerts: {
    id: number
    date: string
    venue: string | null
    city: string | null
    country: string | null
    totalTickets: number
    ticketsSold: number
    revenue: number
    selloutPercentage: number
  }[]
  monthlyRevenue: { month: string; revenue: number; tickets: number }[]
  interactionTimeline: { date: string; views: number; clicks: number; purchases: number }[]
}

export async function getArtistById(artistId: number): Promise<ArtistAnalytics | null> {
  const artists = await getTopArtistsAnalytics(1000)
  return artists.find((a) => a.id === artistId) || null
}

export async function getArtistDetailedAnalytics(artistId: number): Promise<ArtistDetailedAnalytics | null> {
  const supabase = await createClient()
  
  // Get artist with all related data
  const { data: artist } = await supabase
    .from('artists')
    .select(`
      id,
      name,
      genre,
      social_media_handle,
      concerts (
        id,
        date,
        venue,
        city,
        country,
        total_tickets,
        tickets_sold
      ),
      interactions (
        id,
        interaction_type,
        amount,
        timestamp
      ),
      conversions (
        id,
        converted_to_purchase
      )
    `)
    .eq('id', artistId)
    .single()

  if (!artist) return null

  // Calculate basic analytics
  const ticketPurchases = artist.interactions?.filter(
    (i: DbInteraction) => i.interaction_type === 'TICKET_PURCHASE'
  ) || []
  const revenue = ticketPurchases.reduce((sum: number, i: DbInteraction) => sum + (Number(i.amount) || 0), 0)
  const ticketsSold = ticketPurchases.length

  const totalTickets = artist.concerts?.reduce(
    (sum: number, c: DbConcert) => sum + (c.total_tickets || 0),
    0
  ) || 0

  const avgTicketPrice = ticketsSold > 0 ? revenue / ticketsSold : 0

  const now = new Date()
  const upcomingConcerts = artist.concerts?.filter(
    (c: DbConcert) => new Date(c.date) > now
  ).length || 0

  const interactions = artist.interactions || []
  const views = interactions.filter((i: DbInteraction) => i.interaction_type === 'VIEW').length
  const clicks = interactions.filter((i: DbInteraction) => i.interaction_type === 'CLICK').length
  const purchases = ticketsSold
  const merchPurchases = interactions.filter((i: DbInteraction) => i.interaction_type === 'MERCH_PURCHASE')
  const streams = interactions.filter((i: DbInteraction) => i.interaction_type === 'STREAM').length
  const socialEngagements = interactions.filter((i: DbInteraction) => i.interaction_type === 'SOCIAL_ENGAGEMENT').length

  // Calculate merch revenue
  const merchRevenue = merchPurchases.reduce((sum: number, i: DbInteraction) => sum + (Number(i.amount) || 0), 0)
  const averageMerchPrice = merchPurchases.length > 0 ? merchRevenue / merchPurchases.length : 0

  const viewToClickRate = views > 0 ? (clicks / views) * 100 : 0
  const clickToPurchaseRate = clicks > 0 ? (purchases / clicks) * 100 : 0
  const overallConversionRate = views > 0 ? (purchases / views) * 100 : 0

  // Process concerts with revenue data
  const concertsWithRevenue = artist.concerts?.map((concert: DbConcert) => {
    const concertRevenue = concert.tickets_sold * avgTicketPrice
    const selloutPercentage = concert.total_tickets > 0 
      ? (concert.tickets_sold / concert.total_tickets) * 100 
      : 0

    return {
      id: concert.id,
      date: concert.date,
      venue: concert.venue ?? null,
      city: concert.city ?? null,
      country: concert.country ?? null,
      totalTickets: concert.total_tickets,
      ticketsSold: concert.tickets_sold,
      revenue: concertRevenue,
      selloutPercentage,
    }
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) || []

  // Calculate monthly revenue
  const monthlyData: { [key: string]: { revenue: number; tickets: number } } = {}
  ticketPurchases.forEach((purchase: DbInteraction) => {
    if (!purchase.timestamp) return
    const date = new Date(purchase.timestamp)
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    
    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = { revenue: 0, tickets: 0 }
    }
    monthlyData[monthKey].revenue += Number(purchase.amount) || 0
    monthlyData[monthKey].tickets += 1
  })

  const monthlyRevenue = Object.entries(monthlyData)
    .map(([month, data]) => ({ month, ...data }))
    .sort((a, b) => a.month.localeCompare(b.month))

  // Calculate interaction timeline (daily aggregations)
  const timelineData: { [key: string]: { views: number; clicks: number; purchases: number } } = {}
  interactions.forEach((interaction: DbInteraction) => {
    if (!interaction.timestamp) return
    const date = new Date(interaction.timestamp)
    const dateKey = date.toISOString().split('T')[0]
    
    if (!timelineData[dateKey]) {
      timelineData[dateKey] = { views: 0, clicks: 0, purchases: 0 }
    }
    
    if (interaction.interaction_type === 'VIEW') timelineData[dateKey].views++
    if (interaction.interaction_type === 'CLICK') timelineData[dateKey].clicks++
    if (interaction.interaction_type === 'TICKET_PURCHASE') timelineData[dateKey].purchases++
  })

  const interactionTimeline = Object.entries(timelineData)
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30) // Last 30 days

  return {
    id: artist.id,
    name: artist.name,
    genre: artist.genre,
    totalRevenue: revenue,
    totalTicketsSold: ticketsSold,
    totalTicketsAvailable: totalTickets,
    conversionRate: overallConversionRate,
    averageTicketPrice: avgTicketPrice,
    upcomingConcerts,
    totalInteractions: interactions.length,
    totalViews: views,
    totalClicks: clicks,
    totalPurchases: purchases,
    totalMerchPurchases: merchPurchases.length,
    totalStreams: streams,
    totalSocialEngagements: socialEngagements,
    viewToClickRate,
    clickToPurchaseRate,
    merchRevenue,
    averageMerchPrice,
    socialMediaHandle: artist.social_media_handle,
    concerts: concertsWithRevenue,
    monthlyRevenue,
    interactionTimeline,
  }
}

export async function getArtistTopFans(artistId: number, limit: number = 10): Promise<TopFan[]> {
  const supabase = await createClient()

  // Get user-artist attributions with user details
  const { data: attributions, error } = await supabase
    .from('user_artist_attributions')
    .select(`
      user_id,
      attribution_score,
      total_interactions,
      view_count,
      click_count,
      ticket_purchase_count,
      merch_purchase_count,
      social_engagement_count,
      stream_count,
      total_spent,
      first_interaction,
      last_interaction,
      users (
        first_name,
        last_name,
        username,
        email
      )
    `)
    .eq('artist_id', artistId)
    .order('attribution_score', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching top fans:', error)
    return []
  }

  if (!attributions || attributions.length === 0) {
    return []
  }

  return attributions.map((attr: DbAttribution) => {
    // Handle users field which can be an object, array, or null
    const user = Array.isArray(attr.users) ? attr.users[0] : attr.users
    const userName = user?.first_name && user?.last_name 
      ? `${user.first_name} ${user.last_name}`
      : user?.username || user?.email?.split('@')[0] || 'Unknown User'

    return {
      userId: attr.user_id,
      userName,
      userEmail: user?.email || '',
      attributionScore: Number(attr.attribution_score) || 0,
      totalInteractions: attr.total_interactions || 0,
      viewCount: attr.view_count || 0,
      clickCount: attr.click_count || 0,
      ticketPurchaseCount: attr.ticket_purchase_count || 0,
      merchPurchaseCount: attr.merch_purchase_count || 0,
      socialEngagementCount: attr.social_engagement_count || 0,
      streamCount: attr.stream_count || 0,
      totalSpent: Number(attr.total_spent) || 0,
      firstInteraction: attr.first_interaction,
      lastInteraction: attr.last_interaction,
    }
  })
}
