import { NextResponse } from 'next/server';
import { getTopArtistsAnalytics } from '@/lib/analytics-supabase';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const artists = await getTopArtistsAnalytics(limit);
    return NextResponse.json(artists);
  } catch (error) {
    console.error('Error fetching top artists:', error);
    return NextResponse.json(
      { error: 'Failed to fetch top artists' },
      { status: 500 }
    );
  }
}
