import { useState } from "react";
import { Trip } from "@/api/entities";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Plane } from "lucide-react";

const DESTINATION_SUGGESTIONS = [
  "Tokyo, Japan", "Bali, Indonesia", "Paris, France", "New York, USA",
  "Rome, Italy", "Bangkok, Thailand", "Barcelona, Spain", "Sydney, Australia"
];

export default function NewTrip() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    destination: "",
    start_date: "",
    end_date: "",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) { setError("Give your trip a name"); return; }
    setSaving(true);
    try {
      const trip = await Trip.create({ ...form, status: "upcoming" });
      navigate(createPageUrl(`TripDetail?id=${trip.id}`));
    } catch (err) {
      setError("Something went wrong. Try again.");
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-5 pt-12 pb-4 flex items-center gap-3">
        <button
          onClick={() => navigate(createPageUrl("Dashboard"))}
          className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center"
        >
          <ArrowLeft size={18} className="text-gray-600" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">New Trip</h1>
      </div>

      <div className="px-5 py-6 max-w-lg mx-auto">
        {/* Hero */}
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-6 mb-6 text-white text-center">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Plane size={28} className="text-white" />
          </div>
          <h2 className="font-bold text-xl">Where are you headed?</h2>
          <p className="text-indigo-200 text-sm mt-1">Add your trip and we'll keep track of everything</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Trip name *</label>
            <input
              type="text"
              placeholder="e.g. Europe Summer 2026"
              value={form.name}
              onChange={e => setForm({...form, name: e.target.value})}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Destination</label>
            <input
              type="text"
              placeholder="e.g. Bali, Indonesia"
              value={form.destination}
              onChange={e => setForm({...form, destination: e.target.value})}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <div className="flex flex-wrap gap-2 mt-2">
              {DESTINATION_SUGGESTIONS.slice(0, 4).map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setForm({...form, destination: d})}
                  className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full hover:bg-indigo-100 transition-colors"
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Start date</label>
              <input
                type="date"
                value={form.start_date}
                onChange={e => setForm({...form, start_date: e.target.value})}
                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">End date</label>
              <input
                type="date"
                value={form.end_date}
                onChange={e => setForm({...form, end_date: e.target.value})}
                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-indigo-600 text-white font-semibold py-3.5 rounded-2xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {saving ? "Creating trip..." : "Create Trip →"}
          </button>
        </form>
      </div>
    </div>
  );
}
