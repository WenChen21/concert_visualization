"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import MetricCard from "@/components/dashboard/MetricCard";
import ConcertList from "@/components/dashboard/ConcertList";
import RevenueChart from "@/components/dashboard/RevenueChart";
import TopFans from "@/components/dashboard/TopFans";
import type { ArtistDetailedAnalytics } from "@/lib/analytics-supabase";

export default function ArtistDashboard() {
  const params = useParams();
  const artistId = params.id as string;

  const [artist, setArtist] = useState<ArtistDetailedAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchArtistData() {
      try {
        setLoading(true);
        const response = await fetch(`/api/artists/${artistId}/analytics`);

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("Artist not found");
          }
          throw new Error("Failed to fetch artist data");
        }

        const data = await response.json();
        setArtist(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        console.error("Error fetching artist data:", err);
      } finally {
        setLoading(false);
      }
    }

    if (artistId) {
      fetchArtistData();
    }
  }, [artistId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading artist dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !artist) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">
            Error: {error || "Artist not found"}
          </p>
          <div className="space-x-4">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Retry
            </button>
            <Link
              href="/"
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 inline-block"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <Link
                href="/"
                className="text-sm text-blue-600 hover:text-blue-800 mb-2 inline-block"
              >
                ← Back to Dashboard
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">
                {artist.name}
              </h1>
              <div className="flex items-center gap-4 mt-2">
                {artist.genre && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    {artist.genre}
                  </span>
                )}
                {artist.socialMediaHandle && (
                  <a
                    href={`https://instagram.com/${artist.socialMediaHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-600 hover:text-blue-600"
                  >
                    @{artist.socialMediaHandle}
                  </a>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                ● Live Data
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics - Ticket Sales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <MetricCard
            title="Ticket Revenue"
            value={`$${artist.totalRevenue.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`}
            subtitle="From ticket sales"
            icon={<span className="text-2xl">💰</span>}
          />
          <MetricCard
            title="Tickets Sold"
            value={artist.totalTicketsSold.toLocaleString()}
            subtitle={`${artist.totalTicketsAvailable.toLocaleString()} total available`}
            icon={<span className="text-2xl">🎫</span>}
          />
          <MetricCard
            title="Merch Revenue"
            value={`$${artist.merchRevenue.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`}
            subtitle={`${artist.totalMerchPurchases} items sold`}
            icon={<span className="text-2xl">👕</span>}
          />
          <MetricCard
            title="Total Streams"
            value={artist.totalStreams.toLocaleString()}
            subtitle="Music streams"
            icon={<span className="text-2xl">🎵</span>}
          />
        </div>

        {/* Additional Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Conversion Rate"
            value={`${artist.conversionRate.toFixed(2)}%`}
            subtitle={`${artist.totalViews} views → ${artist.totalPurchases} purchases`}
            icon={<span className="text-2xl">📈</span>}
          />
          <MetricCard
            title="Avg Ticket Price"
            value={`$${artist.averageTicketPrice.toFixed(2)}`}
            subtitle={`${artist.upcomingConcerts} upcoming concerts`}
            icon={<span className="text-2xl">🎤</span>}
          />
          <MetricCard
            title="Avg Merch Price"
            value={`$${artist.averageMerchPrice.toFixed(2)}`}
            subtitle="Per item"
            icon={<span className="text-2xl">🛍️</span>}
          />
          <MetricCard
            title="Social Engagement"
            value={artist.totalSocialEngagements.toLocaleString()}
            subtitle="Interactions"
            icon={<span className="text-2xl">💬</span>}
          />
        </div>

        {/* Engagement Metrics - All 6 Interaction Types */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              🎯 Complete Engagement Funnel
            </h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">👁️ Views</span>
                  <span className="font-semibold text-gray-900">
                    {artist.totalViews.toLocaleString()} (100%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-500 h-3 rounded-full"
                    style={{ width: "100%" }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">👆 Clicks</span>
                  <span className="font-semibold text-gray-900">
                    {artist.totalClicks.toLocaleString()} (
                    {artist.viewToClickRate.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-indigo-500 h-3 rounded-full"
                    style={{
                      width: `${Math.min(artist.viewToClickRate, 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">🎫 Ticket Purchases</span>
                  <span className="font-semibold text-gray-900">
                    {artist.totalPurchases.toLocaleString()} (
                    {artist.conversionRate.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full"
                    style={{
                      width: `${Math.min(artist.conversionRate, 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">👕 Merch Purchases</span>
                  <span className="font-semibold text-gray-900">
                    {artist.totalMerchPurchases.toLocaleString()} (
                    {artist.totalViews > 0
                      ? (
                          (artist.totalMerchPurchases / artist.totalViews) *
                          100
                        ).toFixed(1)
                      : 0}
                    %)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-purple-500 h-3 rounded-full"
                    style={{
                      width: `${
                        artist.totalViews > 0
                          ? Math.min(
                              (artist.totalMerchPurchases / artist.totalViews) *
                                100,
                              100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">🎵 Streams</span>
                  <span className="font-semibold text-gray-900">
                    {artist.totalStreams.toLocaleString()} (
                    {artist.totalViews > 0
                      ? (
                          (artist.totalStreams / artist.totalViews) *
                          100
                        ).toFixed(1)
                      : 0}
                    %)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-pink-500 h-3 rounded-full"
                    style={{
                      width: `${
                        artist.totalViews > 0
                          ? Math.min(
                              (artist.totalStreams / artist.totalViews) * 100,
                              100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">💬 Social Engagement</span>
                  <span className="font-semibold text-gray-900">
                    {artist.totalSocialEngagements.toLocaleString()} (
                    {artist.totalViews > 0
                      ? (
                          (artist.totalSocialEngagements / artist.totalViews) *
                          100
                        ).toFixed(1)
                      : 0}
                    %)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-orange-500 h-3 rounded-full"
                    style={{
                      width: `${
                        artist.totalViews > 0
                          ? Math.min(
                              (artist.totalSocialEngagements /
                                artist.totalViews) *
                                100,
                              100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Total Interactions Breakdown */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg shadow-md p-6 border border-blue-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              📊 Interaction Breakdown
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-700">
                  Total Interactions
                </span>
                <span className="text-2xl font-bold text-gray-900">
                  {artist.totalInteractions.toLocaleString()}
                </span>
              </div>
              <div className="border-t border-blue-200 pt-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Views</span>
                  <span className="font-semibold">{artist.totalViews}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Clicks</span>
                  <span className="font-semibold">{artist.totalClicks}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Ticket Purchases</span>
                  <span className="font-semibold">{artist.totalPurchases}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Merch Purchases</span>
                  <span className="font-semibold">
                    {artist.totalMerchPurchases}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Streams</span>
                  <span className="font-semibold">{artist.totalStreams}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Social Engagements</span>
                  <span className="font-semibold">
                    {artist.totalSocialEngagements}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Revenue Over Time
            </h3>
            <RevenueChart data={artist.monthlyRevenue} />
          </div>
        </div>

        {/* Concerts Section */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Concerts ({artist.concerts.length})
          </h2>
          <ConcertList concerts={artist.concerts} />
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg shadow-md p-6 border border-purple-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              📊 Performance Summary
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-700">
                  Total Interactions
                </span>
                <span className="text-sm font-bold text-gray-900">
                  {artist.totalInteractions.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-700">
                  View to Click Rate
                </span>
                <span className="text-sm font-bold text-gray-900">
                  {artist.viewToClickRate.toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-700">
                  Click to Purchase Rate
                </span>
                <span className="text-sm font-bold text-gray-900">
                  {artist.clickToPurchaseRate.toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-700">
                  Overall Conversion
                </span>
                <span className="text-sm font-bold text-gray-900">
                  {artist.conversionRate.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg shadow-md p-6 border border-blue-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              🎯 Revenue Breakdown
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-700">Total Revenue</span>
                <span className="text-sm font-bold text-green-600">
                  $
                  {(artist.totalRevenue + artist.merchRevenue).toLocaleString()}
                </span>
              </div>
              <div className="border-t border-blue-200 pt-2 space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-gray-600">Ticket Sales</span>
                  <span className="text-xs font-semibold text-gray-900">
                    ${artist.totalRevenue.toLocaleString()} (
                    {(
                      (artist.totalRevenue /
                        (artist.totalRevenue + artist.merchRevenue || 1)) *
                      100
                    ).toFixed(0)}
                    %)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-600">Merch Sales</span>
                  <span className="text-xs font-semibold text-gray-900">
                    ${artist.merchRevenue.toLocaleString()} (
                    {(
                      (artist.merchRevenue /
                        (artist.totalRevenue + artist.merchRevenue || 1)) *
                      100
                    ).toFixed(0)}
                    %)
                  </span>
                </div>
              </div>
              <div className="border-t border-blue-200 pt-2 space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-gray-600">Total Concerts</span>
                  <span className="text-xs font-semibold">
                    {artist.concerts.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-600">
                    Avg Revenue/Concert
                  </span>
                  <span className="text-xs font-semibold">
                    $
                    {artist.concerts.length > 0
                      ? (
                          (artist.totalRevenue + artist.merchRevenue) /
                          artist.concerts.length
                        ).toFixed(2)
                      : "0.00"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Top Fans Section */}
        <div className="mt-8">
          <TopFans artistId={parseInt(artistId)} />
        </div>
      </main>

      {/* Footer */}
    </div>
  );
}
