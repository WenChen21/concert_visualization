import { prisma } from './prisma'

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
  viewToClickRate: number
  clickToPurchaseRate: number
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
  // Get total revenue from ticket sales
  const revenueData = await prisma.interactions.aggregate({
    where: {
      interaction_type: 'TICKET_PURCHASE',
    },
    _sum: {
      amount: true,
    },
  })

  // Get total tickets sold
  const ticketsSold = await prisma.interactions.count({
    where: {
      interaction_type: 'TICKET_PURCHASE',
    },
  })

  // Get conversion data
  const conversions = await prisma.conversions.aggregate({
    _avg: {
      converted_to_purchase: true,
    },
  })

  // Get counts
  const [artistCount, concertCount, userCount] = await Promise.all([
    prisma.artists.count(),
    prisma.concerts.count(),
    prisma.users.count(),
  ])

  // Calculate growth (comparing last 30 days vs previous 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const sixtyDaysAgo = new Date()
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60)

  const [recentRevenue, previousRevenue] = await Promise.all([
    prisma.interactions.aggregate({
      where: {
        interaction_type: 'TICKET_PURCHASE',
        timestamp: { gte: thirtyDaysAgo },
      },
      _sum: { amount: true },
    }),
    prisma.interactions.aggregate({
      where: {
        interaction_type: 'TICKET_PURCHASE',
        timestamp: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
      },
      _sum: { amount: true },
    }),
  ])

  const revenueGrowth = previousRevenue._sum.amount
    ? ((Number(recentRevenue._sum.amount || 0) - Number(previousRevenue._sum.amount)) /
        Number(previousRevenue._sum.amount)) *
      100
    : 0

  return {
    totalRevenue: Number(revenueData._sum.amount || 0),
    totalTicketsSold: ticketsSold,
    averageConversionRate: (conversions._avg.converted_to_purchase || 0) * 100,
    totalArtists: artistCount,
    totalConcerts: concertCount,
    totalUsers: userCount,
    revenueGrowth,
    ticketSalesGrowth: 0, // Can be calculated similarly
  }
}

export async function getTopArtistsAnalytics(limit: number = 10): Promise<ArtistAnalytics[]> {
  const artists = await prisma.artists.findMany({
    include: {
      concerts: true,
      interactions: true,
      conversions: true,
    },
  })

  const artistAnalytics: ArtistAnalytics[] = await Promise.all(
    artists.map(async (artist) => {
      // Calculate revenue
      const revenue = artist.interactions
        .filter((i) => i.interaction_type === 'TICKET_PURCHASE')
        .reduce((sum, i) => sum + Number(i.amount || 0), 0)

      // Calculate tickets sold
      const ticketsSold = artist.interactions.filter(
        (i) => i.interaction_type === 'TICKET_PURCHASE'
      ).length

      // Calculate total tickets available
      const totalTickets = artist.concerts.reduce(
        (sum, c) => sum + (c.total_tickets || 0),
        0
      )

      // Calculate average ticket price
      const avgTicketPrice =
        ticketsSold > 0 ? revenue / ticketsSold : 0

      // Count upcoming concerts
      const upcomingConcerts = artist.concerts.filter(
        (c) => new Date(c.date) > new Date()
      ).length

      // Interaction metrics
      const totalInteractions = artist.interactions.length
      const views = artist.interactions.filter((i) => i.interaction_type === 'VIEW').length
      const clicks = artist.interactions.filter((i) => i.interaction_type === 'CLICK').length
      const purchases = artist.interactions.filter(
        (i) => i.interaction_type === 'TICKET_PURCHASE'
      ).length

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
        totalInteractions,
        totalViews: views,
        totalClicks: clicks,
        totalPurchases: purchases,
        viewToClickRate,
        clickToPurchaseRate,
        socialMediaHandle: artist.social_media_handle,
      }
    })
  )

  // Sort by revenue and return top artists
  return artistAnalytics
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
    .slice(0, limit)
}

export async function getArtistById(artistId: number): Promise<ArtistAnalytics | null> {
  const artists = await getTopArtistsAnalytics(1000)
  return artists.find((a) => a.id === artistId) || null
}
