import { useState, useEffect } from "react";
import { Trip, ItineraryItem } from "@/api/entities";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  ArrowLeft, Plus, Plane, Hotel, Bus, Train, Ship, Zap, MapPin,
  Clock, ChevronRight, Ticket, Navigation, ExternalLink, Calendar,
  AlertCircle, CheckCircle2
} from "lucide-react";
import { format, parseISO, isAfter, isBefore, differenceInMinutes, addMinutes } from "date-fns";

const TYPE_CONFIG = {
  flight: { icon: Plane, color: "bg-blue-500", label: "Flight", lightBg: "bg-blue-50", textColor: "text-blue-700" },
  accommodation: { icon: Hotel, color: "bg-purple-500", label: "Accommodation", lightBg: "bg-purple-50", textColor: "text-purple-700" },
  bus: { icon: Bus, color: "bg-orange-500", label: "Bus", lightBg: "bg-orange-50", textColor: "text-orange-700" },
  train: { icon: Train, color: "bg-green-500", label: "Train", lightBg: "bg-green-50", textColor: "text-green-700" },
  ferry: { icon: Ship, color: "bg-cyan-500", label: "Ferry", lightBg: "bg-cyan-50", textColor: "text-cyan-700" },
  activity: { icon: Zap, color: "bg-yellow-500", label: "Activity", lightBg: "bg-yellow-50", textColor: "text-yellow-700" },
  transfer: { icon: Navigation, color: "bg-pink-500", label: "Transfer", lightBg: "bg-pink-50", textColor: "text-pink-700" },
  other: { icon: MapPin, color: "bg-gray-500", label: "Other", lightBg: "bg-gray-50", textColor: "text-gray-700" },
};

export default function TripDetail() {
  const [trip, setTrip] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("now");
  const navigate = useNavigate();

  const params = new URLSearchParams(window.location.search);
  const tripId = params.get("id");

  useEffect(() => {
    if (tripId) loadData();
  }, [tripId]);

  const loadData = async () => {
    const [tripData, itemsData] = await Promise.all([
      Trip.get(tripId),
      ItineraryItem.filter({ trip_id: tripId })
    ]);
    setTrip(tripData);
    setItems(itemsData.sort((a, b) => new Date(a.start_datetime) - new Date(b.start_datetime)));
    setLoading(false);
  };

  const now = new Date();

  const getNowCard = () => {
    if (!items.length) return null;

    // Find currently active item
    const active = items.find(item => {
      if (!item.start_datetime) return false;
      const start = parseISO(item.start_datetime);
      const end = item.end_datetime ? parseISO(item.end_datetime) : addMinutes(start, 60);
      return isAfter(now, start) && isBefore(now, end);
    });
    if (active) return { item: active, status: "active" };

    // Find next upcoming item
    const upcoming = items.filter(item => item.start_datetime && isAfter(parseISO(item.start_datetime), now));
    if (upcoming.length > 0) return { item: upcoming[0], status: "upcoming" };

    return null;
  };

  const nowCard = getNowCard();

  const groupedByDay = items.reduce((acc, item) => {
    if (!item.start_datetime) return acc;
    const day = format(parseISO(item.start_datetime), "yyyy-MM-dd");
    if (!acc[day]) acc[day] = [];
    acc[day].push(item);
    return acc;
  }, {});

  const ItemCard = ({ item, compact = false }) => {
    const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.other;
    const Icon = config.icon;
    const isActive = item.start_datetime && item.end_datetime &&
      isAfter(now, parseISO(item.start_datetime)) && isBefore(now, parseISO(item.end_datetime));
    const isDone = item.end_datetime && isBefore(parseISO(item.end_datetime), now);

    return (
      <div className={`relative bg-white rounded-2xl p-4 shadow-sm border ${
        isActive ? "border-indigo-300 ring-1 ring-indigo-200" : "border-gray-100"
      } ${isDone ? "opacity-50" : ""}`}>
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 ${config.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
            <Icon size={18} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-medium ${config.textColor} ${config.lightBg} px-2 py-0.5 rounded-full`}>
                {config.label}
              </span>
              {isActive && (
                <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full animate-pulse">
                  Now
                </span>
              )}
              {isDone && <CheckCircle2 size={14} className="text-gray-400" />}
            </div>
            <h3 className="font-semibold text-gray-900 mt-1 truncate">{item.title}</h3>
            {item.location_name && (
              <p className="text-gray-500 text-sm flex items-center gap-1 mt-0.5">
                <MapPin size={12} />
                {item.location_name}
              </p>
            )}
            {item.start_datetime && (
              <p className="text-gray-400 text-xs flex items-center gap-1 mt-1">
                <Clock size={11} />
                {format(parseISO(item.start_datetime), "h:mm a")}
                {item.end_datetime && ` → ${format(parseISO(item.end_datetime), "h:mm a")}`}
              </p>
            )}
            {item.confirmation_number && (
              <p className="text-gray-400 text-xs mt-1">
                Ref: <span className="font-mono text-gray-600">{item.confirmation_number}</span>
              </p>
            )}
          </div>
        </div>
        {!compact && (item.ticket_url || item.location_address) && (
          <div className="mt-3 pt-3 border-t border-gray-50 flex gap-2">
            {item.ticket_url && (
              <a
                href={item.ticket_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-600 text-white text-sm font-medium py-2 rounded-xl hover:bg-indigo-700 transition-colors"
              >
                <Ticket size={14} />
                Open Ticket
              </a>
            )}
            {item.location_address && (
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(item.location_address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-1.5 bg-gray-100 text-gray-700 text-sm font-medium py-2 rounded-xl hover:bg-gray-200 transition-colors"
              >
                <Navigation size={14} />
                Directions
              </a>
            )}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div
        className="relative h-52 flex flex-col justify-between p-5 pt-12"
        style={{
          background: trip?.cover_image_url
            ? `url(${trip.cover_image_url}) center/cover`
            : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/60" />
        <button onClick={() => navigate(createPageUrl("Dashboard"))} className="relative z-10 w-9 h-9 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
          <ArrowLeft size={18} className="text-white" />
        </button>
        <div className="relative z-10">
          <h1 className="text-white font-bold text-2xl">{trip?.name}</h1>
          <p className="text-white/80 text-sm flex items-center gap-1">
            <MapPin size={12} />
            {trip?.destination}
            {trip?.start_date && (
              <span className="ml-2 flex items-center gap-1">
                <Calendar size={12} />
                {format(parseISO(trip.start_date), "d MMM")} → {trip.end_date && format(parseISO(trip.end_date), "d MMM yyyy")}
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 px-5">
        <div className="flex gap-1 max-w-lg mx-auto">
          {["now", "timeline", "map"].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-medium capitalize transition-colors border-b-2 ${
                activeTab === tab
                  ? "text-indigo-600 border-indigo-600"
                  : "text-gray-400 border-transparent"
              }`}
            >
              {tab === "now" ? "🎯 Now" : tab === "timeline" ? "📅 Timeline" : "🗺️ Map"}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 py-5 max-w-lg mx-auto space-y-4">

        {/* NOW TAB */}
        {activeTab === "now" && (
          <div className="space-y-4">
            {!nowCard ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-3">🌴</div>
                <h3 className="text-gray-700 font-semibold">Nothing active right now</h3>
                <p className="text-gray-400 text-sm mt-1">Add items to your itinerary to see what's coming up</p>
              </div>
            ) : (
              <>
                <div className={`rounded-2xl p-4 ${
                  nowCard.status === "active"
                    ? "bg-indigo-600 text-white"
                    : "bg-amber-50 border border-amber-200"
                }`}>
                  <p className={`text-xs font-semibold uppercase tracking-wide mb-1 ${
                    nowCard.status === "active" ? "text-indigo-200" : "text-amber-600"
                  }`}>
                    {nowCard.status === "active" ? "🔴 Happening Right Now" : "⏱ Coming Up Next"}
                  </p>
                  {nowCard.status === "upcoming" && nowCard.item.start_datetime && (
                    <p className={`text-sm font-bold mb-2 text-amber-700`}>
                      In {differenceInMinutes(parseISO(nowCard.item.start_datetime), now)} minutes
                      · {format(parseISO(nowCard.item.start_datetime), "h:mm a")}
                    </p>
                  )}
                </div>

                <ItemCard item={nowCard.item} />

                {/* What's coming after */}
                {nowCard.status === "active" && (
                  (() => {
                    const nextItems = items.filter(i =>
                      i.start_datetime && isAfter(parseISO(i.start_datetime), now)
                    ).slice(0, 2);
                    return nextItems.length > 0 ? (
                      <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Coming up</p>
                        <div className="space-y-2">
                          {nextItems.map(item => <ItemCard key={item.id} item={item} compact />)}
                        </div>
                      </div>
                    ) : null;
                  })()
                )}
              </>
            )}
          </div>
        )}

        {/* TIMELINE TAB */}
        {activeTab === "timeline" && (
          <div className="space-y-6">
            {Object.keys(groupedByDay).length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-3">📋</div>
                <h3 className="text-gray-700 font-semibold">No items yet</h3>
                <p className="text-gray-400 text-sm mt-1">Tap + to add flights, hotels, buses and more</p>
              </div>
            ) : (
              Object.entries(groupedByDay).map(([day, dayItems]) => (
                <div key={day}>
                  <h3 className="text-sm font-bold text-gray-500 mb-3">
                    {format(parseISO(day), "EEEE, d MMMM")}
                  </h3>
                  <div className="space-y-2 relative">
                    <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-100" />
                    {dayItems.map(item => (
                      <div key={item.id} className="pl-10 relative">
                        <div className="absolute left-3.5 top-4 w-3 h-3 rounded-full bg-white border-2 border-indigo-400" />
                        <ItemCard item={item} />
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* MAP TAB */}
        {activeTab === "map" && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 h-64 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <MapPin size={32} className="mx-auto mb-2 text-gray-300" />
                <p className="text-sm">Interactive map coming soon</p>
                <p className="text-xs mt-1">Add locations to your items first</p>
              </div>
            </div>
            {items.filter(i => i.location_name).map(item => {
              const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.other;
              const Icon = config.icon;
              return (
                <div key={item.id} className="bg-white rounded-xl p-3 flex items-center gap-3 shadow-sm border border-gray-100">
                  <div className={`w-8 h-8 ${config.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                    <Icon size={14} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
                    <p className="text-xs text-gray-400">{item.location_name}</p>
                  </div>
                  {item.location_address && (
                    <a href={`https://maps.google.com/?q=${encodeURIComponent(item.location_address)}`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink size={14} className="text-gray-400" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Add Item FAB */}
        <div className="fixed bottom-6 right-6">
          <Link
            to={createPageUrl(`AddItem?trip_id=${tripId}`)}
            className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus size={24} className="text-white" />
          </Link>
        </div>
      </div>
    </div>
  );
}
