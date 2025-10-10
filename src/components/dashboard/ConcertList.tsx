interface ConcertListProps {
  concerts: {
    id: number;
    date: string;
    venue: string | null;
    city: string | null;
    country: string | null;
    totalTickets: number;
    ticketsSold: number;
    revenue: number;
    selloutPercentage: number;
  }[];
}

export default function ConcertList({ concerts }: ConcertListProps) {
  const upcomingConcerts = concerts.filter(
    (c) => new Date(c.date) > new Date()
  );
  const pastConcerts = concerts.filter((c) => new Date(c.date) <= new Date());

  const ConcertCard = ({
    concert,
  }: {
    concert: ConcertListProps["concerts"][0];
  }) => {
    const isPast = new Date(concert.date) <= new Date();
    const selloutColor =
      concert.selloutPercentage >= 90
        ? "text-green-600"
        : concert.selloutPercentage >= 70
        ? "text-yellow-600"
        : "text-gray-600";

    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h4 className="font-semibold text-gray-900">
              {concert.venue || "TBA"}
            </h4>
            <p className="text-sm text-gray-600">
              {concert.city}, {concert.country}
            </p>
          </div>
          <span
            className={`text-xs px-2 py-1 rounded-full ${
              isPast
                ? "bg-gray-100 text-gray-600"
                : "bg-green-100 text-green-800"
            }`}
          >
            {isPast ? "Past" : "Upcoming"}
          </span>
        </div>

        <p className="text-sm text-gray-500 mb-3">
          {new Date(concert.date).toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Tickets Sold</p>
            <p className="font-semibold text-gray-900">
              {concert.ticketsSold.toLocaleString()} /{" "}
              {concert.totalTickets.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Revenue</p>
            <p className="font-semibold text-gray-900">
              ${concert.revenue.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-600">Sellout</span>
            <span className={`font-semibold ${selloutColor}`}>
              {concert.selloutPercentage.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                concert.selloutPercentage >= 90
                  ? "bg-green-600"
                  : concert.selloutPercentage >= 70
                  ? "bg-yellow-600"
                  : "bg-gray-400"
              }`}
              style={{ width: `${Math.min(concert.selloutPercentage, 100)}%` }}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {upcomingConcerts.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Upcoming Concerts ({upcomingConcerts.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingConcerts.map((concert) => (
              <ConcertCard key={concert.id} concert={concert} />
            ))}
          </div>
        </div>
      )}

      {pastConcerts.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Past Concerts ({pastConcerts.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pastConcerts.slice(0, 6).map((concert) => (
              <ConcertCard key={concert.id} concert={concert} />
            ))}
          </div>
          {pastConcerts.length > 6 && (
            <p className="text-sm text-gray-500 text-center mt-4">
              And {pastConcerts.length - 6} more past concerts...
            </p>
          )}
        </div>
      )}

      {concerts.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No concerts scheduled
        </div>
      )}
    </div>
  );
}
