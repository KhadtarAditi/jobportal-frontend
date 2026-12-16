import { Search, MapPin } from "lucide-react";

export default function SearchBar({
  keyword,
  location,
  onKeywordChange,
  onLocationChange,
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">

      <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">

        <Search size={20} className="text-slate-400" />

        <input
          type="text"
          aria-label="Search jobs"
          placeholder="Job title, skill or company"
          value={keyword}
          onChange={(e) =>
            onKeywordChange(e.target.value)
          }
          className="w-full bg-transparent outline-none text-slate-700"
        />

      </div>

      <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">

        <MapPin size={20} className="text-slate-400" />

        <input
          type="text"
          aria-label="Job location"
          placeholder="City or location"
          value={location}
          onChange={(e) =>
            onLocationChange(e.target.value)
          }
          className="w-full bg-transparent outline-none text-slate-700"
        />

      </div>

    </div>
  );
}