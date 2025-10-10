import { NextRequest, NextResponse } from 'next/server';
import { getArtistDetailedAnalytics } from '@/lib/analytics-supabase';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const artistId = parseInt(id, 10);

    if (isNaN(artistId)) {
      return NextResponse.json(
        { error: 'Invalid artist ID' },
        { status: 400 }
      );
    }

    const artist = await getArtistDetailedAnalytics(artistId);

    if (!artist) {
      return NextResponse.json(
        { error: 'Artist not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(artist);
  } catch (error) {
    console.error('Error fetching artist analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch artist analytics' },
      { status: 500 }
    );
  }
}
