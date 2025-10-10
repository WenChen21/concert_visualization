"use client";

import { useEffect, useState } from "react";
import MetricCard from "@/components/dashboard/MetricCard";
import ArtistTable from "@/components/dashboard/ArtistTable";
import InsightsPanel from "@/components/dashboard/InsightsPanel";
import type {
  DashboardMetrics,
  ArtistAnalytics,
} from "@/lib/analytics-supabase";

export default function Home() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [topArtists, setTopArtists] = useState<ArtistAnalytics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [metricsRes, artistsRes] = await Promise.all([
          fetch("/api/dashboard/metrics"),
          fetch("/api/dashboard/artists?limit=10"),
        ]);

        if (!metricsRes.ok || !artistsRes.ok) {
          throw new Error("Failed to fetch dashboard data");
        }

        const [metricsData, artistsData] = await Promise.all([
          metricsRes.json(),
          artistsRes.json(),
        ]);

        setMetrics(metricsData);
        setTopArtists(artistsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">
            Error: {error || "Failed to load data"}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Retry
          </button>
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
              <h1 className="text-3xl font-bold text-gray-900">
                Concert Analytics Dashboard
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Real-time insights into artist performance and concert sales
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                ● Live
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Revenue"
            value={`$${metrics.totalRevenue.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`}
            subtitle="From ticket sales"
            trend={{
              value: metrics.revenueGrowth,
              isPositive: metrics.revenueGrowth >= 0,
            }}
            icon={<span className="text-2xl">💰</span>}
          />
          <MetricCard
            title="Tickets Sold"
            value={metrics.totalTicketsSold.toLocaleString()}
            subtitle="All-time sales"
            icon={<span className="text-2xl">🎫</span>}
          />
          <MetricCard
            title="Avg Conversion Rate"
            value={`${metrics.averageConversionRate.toFixed(2)}%`}
            subtitle="View to purchase"
            icon={<span className="text-2xl">📈</span>}
          />
          <MetricCard
            title="Active Artists"
            value={metrics.totalArtists}
            subtitle={`${metrics.totalConcerts} concerts`}
            icon={<span className="text-2xl">🎤</span>}
          />
        </div>

        {/* Insights Panel */}
        <div className="mb-8">
          <InsightsPanel artists={topArtists} />
        </div>

        {/* Artist Performance Table */}
        <div className="mb-8">
          <ArtistTable artists={topArtists} />
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Stats
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Users</span>
                <span className="text-sm font-bold text-gray-900">
                  {metrics.totalUsers.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Concerts</span>
                <span className="text-sm font-bold text-gray-900">
                  {metrics.totalConcerts.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Artists</span>
                <span className="text-sm font-bold text-gray-900">
                  {metrics.totalArtists.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Performance Indicators
            </h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">Avg Conversion</span>
                  <span className="text-sm font-semibold">
                    {metrics.averageConversionRate.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{
                      width: `${Math.min(
                        metrics.averageConversionRate * 10,
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">Revenue Growth</span>
                  <span className="text-sm font-semibold">
                    {metrics.revenueGrowth.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      metrics.revenueGrowth >= 0 ? "bg-green-600" : "bg-red-600"
                    }`}
                    style={{
                      width: `${Math.min(
                        Math.abs(metrics.revenueGrowth),
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
    </div>
  );
}
