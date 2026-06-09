import { useState } from "react";
import { ItineraryItem } from "@/api/entities";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  ArrowLeft, Plane, Hotel, Bus, Train, Ship, Zap, Navigation, MapPin
} from "lucide-react";

const TYPES = [
  { value: "flight", label: "Flight", icon: Plane, color: "bg-blue-500", desc: "Domestic or international" },
  { value: "accommodation", label: "Hotel / Airbnb", icon: Hotel, color: "bg-purple-500", desc: "Hotels, apartments, hostels" },
  { value: "bus", label: "Bus", icon: Bus, color: "bg-orange-500", desc: "Intercity or local buses" },
  { value: "train", label: "Train", icon: Train, color: "bg-green-500", desc: "Rail travel" },
  { value: "ferry", label: "Ferry", icon: Ship, color: "bg-cyan-500", desc: "Boat or ferry" },
  { value: "activity", label: "Activity", icon: Zap, color: "bg-yellow-500", desc: "Tours, events, experiences" },
  { value: "transfer", label: "Transfer", icon: Navigation, color: "bg-pink-500", desc: "Taxi, shuttle, ride-share" },
  { value: "other", label: "Other", icon: MapPin, color: "bg-gray-500", desc: "Anything else" },
];

export default function AddItem() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const tripId = params.get("trip_id");

  const [step, setStep] = useState("type"); // type | details
  const [form, setForm] = useState({
    type: "",
    title: "",
    start_datetime: "",
    end_datetime: "",
    location_name: "",
    location_address: "",
    confirmation_number: "",
    ticket_url: "",
    provider: "",
    notes: "",
    trip_id: tripId,
  });
  const [saving, setSaving] = useState(false);

  const selectedType = TYPES.find(t => t.value === form.type);

  const handleTypeSelect = (type) => {
    setForm({ ...form, type: type.value });
    setStep("details");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await ItineraryItem.create(form);
    navigate(createPageUrl(`TripDetail?id=${tripId}`));
  };

  const fieldsByType = {
    flight: ["title", "provider", "start_datetime", "end_datetime", "location_name", "confirmation_number", "ticket_url", "notes"],
    accommodation: ["title", "provider", "start_datetime", "end_datetime", "location_name", "location_address", "confirmation_number", "ticket_url", "notes"],
    bus: ["title", "provider", "start_datetime", "end_datetime", "location_name", "location_address", "confirmation_number", "ticket_url", "notes"],
    train: ["title", "provider", "start_datetime", "end_datetime", "location_name", "location_address", "confirmation_number", "ticket_url", "notes"],
    ferry: ["title", "provider", "start_datetime", "end_datetime", "location_name", "location_address", "confirmation_number", "ticket_url", "notes"],
    activity: ["title", "provider", "start_datetime", "end_datetime", "location_name", "location_address", "confirmation_number", "ticket_url", "notes"],
    transfer: ["title", "provider", "start_datetime", "end_datetime", "location_name", "location_address", "confirmation_number", "notes"],
    other: ["title", "start_datetime", "end_datetime", "location_name", "location_address", "notes"],
  };

  const visibleFields = fieldsByType[form.type] || [];

  const PLACEHOLDERS = {
    flight: { title: "e.g. QF1 Sydney → London", provider: "Qantas", location_name: "Sydney Airport T1" },
    accommodation: { title: "e.g. Airbnb in Shibuya", provider: "Airbnb", location_name: "Hotel name or area" },
    bus: { title: "e.g. FlixBus Melbourne → Sydney", provider: "FlixBus", location_name: "Spencer Street Coach Terminal" },
    train: { title: "e.g. Shinkansen Tokyo → Kyoto", provider: "JR Rail", location_name: "Tokyo Station" },
    ferry: { title: "e.g. Ferry to Santorini", provider: "Blue Star Ferries", location_name: "Piraeus Port" },
    activity: { title: "e.g. Cooking Class Chiang Mai", provider: "Viator", location_name: "Old City, Chiang Mai" },
    transfer: { title: "e.g. Airport Shuttle to Hotel", provider: "Uber / taxi", location_name: "Pickup address" },
    other: { title: "e.g. Visa on arrival", location_name: "Location name" },
  };

  const p = PLACEHOLDERS[form.type] || {};

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-5 pt-12 pb-4 flex items-center gap-3">
        <button
          onClick={() => step === "details" ? setStep("type") : navigate(createPageUrl(`TripDetail?id=${tripId}`))}
          className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center"
        >
          <ArrowLeft size={18} className="text-gray-600" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Add Item</h1>
          {step === "details" && selectedType && (
            <p className="text-gray-400 text-sm">{selectedType.label}</p>
          )}
        </div>
      </div>

      <div className="px-5 py-5 max-w-lg mx-auto">
        {step === "type" && (
          <div>
            <p className="text-gray-500 text-sm mb-4">What are you adding?</p>
            <div className="grid grid-cols-2 gap-3">
              {TYPES.map(type => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.value}
                    onClick={() => handleTypeSelect(type)}
                    className="bg-white rounded-2xl p-4 text-left shadow-sm border border-gray-100 hover:border-indigo-300 hover:shadow-md transition-all"
                  >
                    <div className={`w-10 h-10 ${type.color} rounded-xl flex items-center justify-center mb-3`}>
                      <Icon size={18} className="text-white" />
                    </div>
                    <p className="font-semibold text-gray-900 text-sm">{type.label}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{type.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === "details" && (
          <form onSubmit={handleSubmit} className="space-y-4">

            {visibleFields.includes("title") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
                <input
                  type="text"
                  required
                  placeholder={p.title || "Add a title"}
                  value={form.title}
                  onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            )}

            {visibleFields.includes("provider") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Provider / Operator</label>
                <input
                  type="text"
                  placeholder={p.provider || "Airline, hotel, company..."}
                  value={form.provider}
                  onChange={e => setForm({...form, provider: e.target.value})}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {visibleFields.includes("start_datetime") && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {form.type === "accommodation" ? "Check-in" : "Departure"}
                  </label>
                  <input
                    type="datetime-local"
                    value={form.start_datetime}
                    onChange={e => setForm({...form, start_datetime: e.target.value})}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                  />
                </div>
              )}
              {visibleFields.includes("end_datetime") && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {form.type === "accommodation" ? "Check-out" : "Arrival"}
                  </label>
                  <input
                    type="datetime-local"
                    value={form.end_datetime}
                    onChange={e => setForm({...form, end_datetime: e.target.value})}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                  />
                </div>
              )}
            </div>

            {visibleFields.includes("location_name") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  {form.type === "accommodation" ? "Property name" : form.type === "flight" ? "Airport / Terminal" : "Pickup location"}
                </label>
                <input
                  type="text"
                  placeholder={p.location_name || "Location name"}
                  value={form.location_name}
                  onChange={e => setForm({...form, location_name: e.target.value})}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            )}

            {visibleFields.includes("location_address") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Address (for directions)</label>
                <input
                  type="text"
                  placeholder="Full address"
                  value={form.location_address}
                  onChange={e => setForm({...form, location_address: e.target.value})}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            )}

            {visibleFields.includes("confirmation_number") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirmation / Booking ref</label>
                <input
                  type="text"
                  placeholder="e.g. ABC123"
                  value={form.confirmation_number}
                  onChange={e => setForm({...form, confirmation_number: e.target.value})}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono"
                />
              </div>
            )}

            {visibleFields.includes("ticket_url") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Ticket / Booking URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.ticket_url}
                  onChange={e => setForm({...form, ticket_url: e.target.value})}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            )}

            {visibleFields.includes("notes") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
                <textarea
                  rows={3}
                  placeholder="Any extra info — gate number, seat, special instructions..."
                  value={form.notes}
                  onChange={e => setForm({...form, notes: e.target.value})}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-indigo-600 text-white font-semibold py-3.5 rounded-2xl hover:bg-indigo-700 transition-colors disabled:opacity-50 mt-2"
            >
              {saving ? "Saving..." : "Add to Itinerary →"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
