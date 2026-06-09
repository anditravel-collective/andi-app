import { useState, useEffect } from "react";
import { Trip } from "@/api/entities";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Plus, MapPin, Calendar, ChevronRight, Plane } from "lucide-react";
import { format, isAfter, isBefore, parseISO } from "date-fns";

export default function Dashboard() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    const data = await Trip.list("-created_date");
    setTrips(data);
    setLoading(false);
  };

  const now = new Date();

  const activeTrip = trips.find(t => {
    if (!t.start_date || !t.end_date) return false;
    return isAfter(now, parseISO(t.start_date)) && isBefore(now, parseISO(t.end_date));
  });

  const upcomingTrips = trips.filter(t => {
    if (!t.start_date) return false;
    return isAfter(parseISO(t.start_date), now);
  });

  const pastTrips = trips.filter(t => {
    if (!t.end_date) return false;
    return isBefore(parseISO(t.end_date), now);
  });

  const TripCard = ({ trip, isActive }) => (
    <Link
      to={createPageUrl(`TripDetail?id=${trip.id}`)}
      className={`block rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 ${
        isActive ? "ring-2 ring-indigo-500" : ""
      }`}
    >
      <div
        className="h-36 relative flex items-end p-4"
        style={{
          background: trip.cover_image_url
            ? `url(${trip.cover_image_url}) center/cover`
            : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        {isActive && (
          <span className="absolute top-3 right-3 bg-green-400 text-white text-xs font-semibold px-2 py-1 rounded-full z-10">
            In Progress
          </span>
        )}
        <div className="relative z-10">
          <h3 className="text-white font-bold text-lg leading-tight">{trip.name}</h3>
          <p className="text-white/80 text-sm flex items-center gap-1">
            <MapPin size={12} />
            {trip.destination || "No destination set"}
          </p>
        </div>
      </div>
      <div className="bg-white p-3 flex items-center justify-between">
        <span className="text-gray-500 text-sm flex items-center gap-1">
          <Calendar size={13} />
          {trip.start_date ? format(parseISO(trip.start_date), "d MMM yyyy") : "No date set"}
          {trip.end_date && ` → ${format(parseISO(trip.end_date), "d MMM")}`}
        </span>
        <ChevronRight size={16} className="text-gray-400" />
      </div>
    </Link>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-5 pt-12 pb-5">
        <div className="flex items-center justify-between mb-1">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Trips</h1>
            <p className="text-gray-400 text-sm mt-0.5">
              {format(now, "EEEE, d MMMM yyyy")}
            </p>
          </div>
          <Link
            to={createPageUrl("NewTrip")}
            className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center shadow-md hover:bg-indigo-700 transition-colors"
          >
            <Plus size={20} className="text-white" />
          </Link>
        </div>
      </div>

      <div className="px-5 py-5 space-y-7 max-w-lg mx-auto">

        {loading && (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="rounded-2xl overflow-hidden animate-pulse">
                <div className="h-36 bg-gray-200" />
                <div className="bg-white p-3 h-10 bg-gray-100" />
              </div>
            ))}
          </div>
        )}

        {!loading && trips.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plane size={32} className="text-indigo-400" />
            </div>
            <h3 className="text-gray-700 font-semibold text-lg">No trips yet</h3>
            <p className="text-gray-400 text-sm mt-1 mb-6">Add your first trip to get started</p>
            <Link
              to={createPageUrl("NewTrip")}
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-full font-medium text-sm hover:bg-indigo-700 transition-colors"
            >
              <Plus size={16} />
              Add a Trip
            </Link>
          </div>
        )}

        {!loading && activeTrip && (
          <div>
            <h2 className="text-xs font-semibold text-indigo-600 uppercase tracking-widest mb-3">
              ✈️ Happening Now
            </h2>
            <TripCard trip={activeTrip} isActive />
          </div>
        )}

        {!loading && upcomingTrips.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
              Upcoming
            </h2>
            <div className="space-y-3">
              {upcomingTrips.map(trip => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          </div>
        )}

        {!loading && pastTrips.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
              Past Trips
            </h2>
            <div className="space-y-3 opacity-60">
              {pastTrips.map(trip => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
