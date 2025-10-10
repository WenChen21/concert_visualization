import { NextRequest, NextResponse } from 'next/server'
import { getArtistTopFans } from '@/lib/analytics-supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const artistId = parseInt(id, 10)

    if (isNaN(artistId)) {
      return NextResponse.json(
        { error: 'Invalid artist ID' },
        { status: 400 }
      )
    }

    // Get limit from query params, default to 10
    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get('limit') || '10', 10)

    const topFans = await getArtistTopFans(artistId, limit)

    return NextResponse.json(topFans)
  } catch (error) {
    console.error('Error in top fans API route:', error)
    return NextResponse.json(
      { error: 'Failed to fetch top fans' },
      { status: 500 }
    )
  }
}
