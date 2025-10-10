"use client";

import { useEffect, useState } from "react";

interface TopFan {
  userId: number;
  userName: string;
  userEmail: string;
  attributionScore: number;
  totalInteractions: number;
  viewCount: number;
  clickCount: number;
  ticketPurchaseCount: number;
  merchPurchaseCount: number;
  socialEngagementCount: number;
  streamCount: number;
  totalSpent: number;
  firstInteraction: string;
  lastInteraction: string;
}

interface TopFansProps {
  artistId: number;
}

export default function TopFans({ artistId }: TopFansProps) {
  const [fans, setFans] = useState<TopFan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTopFans() {
      try {
        const response = await fetch(`/api/artists/${artistId}/top-fans`);
        if (response.ok) {
          const data = await response.json();
          setFans(data);
        }
      } catch (error) {
        console.error("Error fetching top fans:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchTopFans();
  }, [artistId]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Top Fans</h2>
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (fans.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Top Fans</h2>
        <p className="text-gray-500">No fan data available yet.</p>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 20) return "text-purple-600 bg-purple-100";
    if (score >= 10) return "text-blue-600 bg-blue-100";
    if (score >= 5) return "text-green-600 bg-green-100";
    return "text-gray-600 bg-gray-100";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 20) return "Super Fan";
    if (score >= 10) return "Engaged";
    if (score >= 5) return "Casual";
    return "Browser";
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Top Fans</h2>
        <p className="text-sm text-gray-500">Attribution scores out of 100</p>
      </div>

      <div className="space-y-4">
        {fans.map((fan, index) => (
          <div
            key={fan.userId}
            className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-semibold">
                  {index + 1}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{fan.userName}</h3>
                  <p className="text-sm text-gray-500">{fan.userEmail}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">
                  {fan.attributionScore.toFixed(1)}
                </div>
                <span
                  className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(
                    fan.attributionScore
                  )}`}
                >
                  {getScoreLabel(fan.attributionScore)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-3">
              <div>
                <p className="text-xs text-gray-500 mb-1">Total Interactions</p>
                <p className="text-lg font-semibold text-gray-900">
                  {fan.totalInteractions}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Total Spent</p>
                <p className="text-lg font-semibold text-green-600">
                  ${fan.totalSpent.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Last Interaction</p>
                <p className="text-sm text-gray-700">
                  {new Date(fan.lastInteraction).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              {fan.viewCount > 0 && (
                <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded">
                  {fan.viewCount} views
                </span>
              )}
              {fan.clickCount > 0 && (
                <span className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded">
                  {fan.clickCount} clicks
                </span>
              )}
              {fan.ticketPurchaseCount > 0 && (
                <span className="px-2 py-1 bg-green-50 text-green-700 rounded">
                  {fan.ticketPurchaseCount} tickets
                </span>
              )}
              {fan.merchPurchaseCount > 0 && (
                <span className="px-2 py-1 bg-purple-50 text-purple-700 rounded">
                  {fan.merchPurchaseCount} merch
                </span>
              )}
              {fan.streamCount > 0 && (
                <span className="px-2 py-1 bg-pink-50 text-pink-700 rounded">
                  {fan.streamCount} streams
                </span>
              )}
              {fan.socialEngagementCount > 0 && (
                <span className="px-2 py-1 bg-orange-50 text-orange-700 rounded">
                  {fan.socialEngagementCount} social
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
