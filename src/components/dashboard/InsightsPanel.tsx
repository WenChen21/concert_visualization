import React from "react";
import type { ArtistAnalytics } from "@/lib/analytics";

interface InsightsPanelProps {
  artists: ArtistAnalytics[];
}

export default function InsightsPanel({ artists }: InsightsPanelProps) {
  // Calculate insights
  const topPerformer = artists[0];
  const bestConversionArtist = [...artists].sort(
    (a, b) => b.conversionRate - a.conversionRate
  )[0];
  const mostUpcoming = [...artists].sort(
    (a, b) => b.upcomingConcerts - a.upcomingConcerts
  )[0];

  const avgConversionRate =
    artists.reduce((sum, a) => sum + a.conversionRate, 0) / artists.length;
  const avgTicketPrice =
    artists.reduce((sum, a) => sum + a.averageTicketPrice, 0) / artists.length;

  const totalRevenue = artists.reduce((sum, a) => sum + a.totalRevenue, 0);
  const totalTicketsSold = artists.reduce(
    (sum, a) => sum + a.totalTicketsSold,
    0
  );

  const insights = [
    {
      title: "🏆 Top Revenue Generator",
      description: `${topPerformer?.name || "N/A"} leads with $${
        topPerformer?.totalRevenue.toLocaleString() || "0"
      } in total revenue`,
      metric: topPerformer?.genre ? `Genre: ${topPerformer.genre}` : "",
    },
    {
      title: "🎯 Best Conversion Rate",
      description: `${
        bestConversionArtist?.name || "N/A"
      } has the highest conversion rate at ${
        bestConversionArtist?.conversionRate.toFixed(2) || "0"
      }%`,
      metric: `${
        bestConversionArtist?.totalViews.toLocaleString() || "0"
      } views → ${
        bestConversionArtist?.totalPurchases.toLocaleString() || "0"
      } purchases`,
    },
    {
      title: "📅 Most Active",
      description: `${mostUpcoming?.name || "N/A"} has ${
        mostUpcoming?.upcomingConcerts || "0"
      } upcoming concerts scheduled`,
      metric: `${
        mostUpcoming?.totalTicketsSold.toLocaleString() || "0"
      } tickets sold so far`,
    },
    {
      title: "📊 Platform Average",
      description: `Average conversion rate across all artists is ${avgConversionRate.toFixed(
        2
      )}%`,
      metric: `Average ticket price: $${avgTicketPrice.toFixed(2)}`,
    },
  ];

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg shadow-md border border-blue-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">💡 Key Insights</h2>
        <span className="text-xs text-gray-600 bg-white px-3 py-1 rounded-full">
          Updated Now
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {insights.map((insight, index) => (
          <div
            key={index}
            className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow"
          >
            <h3 className="text-sm font-bold text-gray-900 mb-2">
              {insight.title}
            </h3>
            <p className="text-sm text-gray-700 mb-1">{insight.description}</p>
            {insight.metric && (
              <p className="text-xs text-gray-500 italic">{insight.metric}</p>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-blue-200">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900">
            $
            {totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-gray-600 mt-1">Total Platform Revenue</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900">
            {totalTicketsSold.toLocaleString()}
          </p>
          <p className="text-xs text-gray-600 mt-1">Total Tickets Sold</p>
        </div>
      </div>
    </div>
  );
}
