interface RevenueChartProps {
  data: { month: string; revenue: number; tickets: number }[];
}

export default function RevenueChart({ data }: RevenueChartProps) {
  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No revenue data available
      </div>
    );
  }

  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);
  const maxTickets = Math.max(...data.map((d) => d.tickets), 1);

  return (
    <div className="space-y-6">
      {/* Revenue Bars */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">
          Monthly Revenue
        </h4>
        <div className="space-y-3">
          {data.map((item, index) => (
            <div key={index}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-600">
                  {new Date(item.month + "-01").toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                  })}
                </span>
                <span className="font-semibold text-gray-900">
                  ${item.revenue.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-6 relative overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-6 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                  style={{ width: `${(item.revenue / maxRevenue) * 100}%` }}
                >
                  <span className="text-xs text-white font-medium">
                    {item.tickets} tickets
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900">
            ${data.reduce((sum, d) => sum + d.revenue, 0).toLocaleString()}
          </p>
          <p className="text-xs text-gray-600 mt-1">Total Revenue</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900">
            {data.reduce((sum, d) => sum + d.tickets, 0).toLocaleString()}
          </p>
          <p className="text-xs text-gray-600 mt-1">Total Tickets</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900">
            $
            {data.length > 0
              ? Math.round(
                  data.reduce((sum, d) => sum + d.revenue, 0) / data.length
                ).toLocaleString()
              : 0}
          </p>
          <p className="text-xs text-gray-600 mt-1">Avg/Month</p>
        </div>
      </div>
    </div>
  );
}
