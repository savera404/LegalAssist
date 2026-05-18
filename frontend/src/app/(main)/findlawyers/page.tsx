"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import {
  fetchVerifiedLawyers,
  Lawyer,
} from "@/lib/redux/slices/LawyerProfileSlice";
import { getImageUrl } from "@/utils/imageUtils";
import Link from "next/link";
// ─── Static Filters ─────────────────────────────────────────────

const PRACTICE_AREAS = [
  "All",
  "Corporate Law",
  "Family Law",
  "Criminal Law",
  "Property Law",
  "Tax Law",
  "Cyber Law",
];

const CITIES = ["All Cities", "Karachi", "Lahore", "Islamabad"];

// ─── Helpers ───────────────────────────────────────────────────

function initials(first: string, last: string) {
  return `${first?.[0] || ""}${last?.[0] || ""}`.toUpperCase();
}

// ─── Card ──────────────────────────────────────────────────────

function LawyerCard({ lawyer }: { lawyer: Lawyer }) {


  return (
    <>
      <div
        className="group relative cursor-pointer rounded-2xl border border-neutral-800/80 hover:border-[#C2902D]/50 transition-all duration-300 overflow-hidden flex flex-col"
        style={{ background: "#111" }}
      >
        {/* Top gold line on hover */}
        <div
          className="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background:
              "linear-gradient(90deg, transparent, #C2902D, transparent)",
          }}
        />

        {/* Avatar overlapping header */}
        <div className="px-5 mt-4 flex items-end justify-between mb-3">
          <div
            className="w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0"
            style={{ borderColor: "#C2902D44", background: "#1a1410" }}
          >
            {lawyer.profilePhoto ? (
              <img
                src={getImageUrl(lawyer.profilePhoto)}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center font-bold text-lg"
                style={{ color: "#C2902D" }}
              >
                {initials(lawyer.firstName, lawyer.lastName)}
              </div>
            )}
          </div>
          <div className="pb-1">
            <span
              className="text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"
              style={{
                background: "#C2902D18",
                color: "#C2902D",
                border: "1px solid #C2902D33",
              }}
            >
              ✦ Verified
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 pb-5 flex flex-col flex-1">
          <h3
            className="text-white font-bold text-base leading-tight mb-0.5"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {lawyer.firstName} {lawyer.lastName}
          </h3>
          <p className="text-xs font-medium mb-3" style={{ color: "#C2902D" }}>
            {lawyer.practiceArea}
          </p>

          {/* Meta pills */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            <span
              className="flex items-center gap-1 text-[10px] text-neutral-500 px-2 py-1 rounded-lg border border-neutral-800"
              style={{ background: "#161616" }}
            >
              📍 {lawyer.city}
            </span>
            <span
              className="flex items-center gap-1 text-[10px] text-neutral-500 px-2 py-1 rounded-lg border border-neutral-800"
              style={{ background: "#161616" }}
            >
              ✉ {lawyer.email}
            </span>
          </div>

          <p className="text-xs text-neutral-500 line-clamp-2 flex-1 mb-4">
            {lawyer.bio || "No bio available"}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-neutral-900">
            <span className="text-xs text-neutral-600">
              {lawyer.phoneNumber}
            </span>
            <Link
              href={`/profile/${lawyer.id
              }`}
            >
              <span
                className="text-xs font-semibold flex items-center gap-1 group-hover:gap-2 transition-all"
                style={{ color: "#C2902D" }}
              >
                View Profile →
              </span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
// ─── Page ──────────────────────────────────────────────────────

export default function LawyersPage() {
  const dispatch = useAppDispatch();

  const { lawyers, loading, error } = useAppSelector(
    (state) => state.lawyerProfiles,
  );

  console.log("Lawyers from state:", lawyers);
  const [search, setSearch] = useState("");
  const [selectedArea, setSelectedArea] = useState("All");
  const [selectedCity, setSelectedCity] = useState("All Cities");

  useEffect(() => {
    dispatch(fetchVerifiedLawyers());
  }, [dispatch]);

  const filtered = useMemo(() => {
    return lawyers.filter((lawyer) => {
      const matchSearch =
        `${lawyer.firstName} ${lawyer.lastName} ${lawyer.city} ${lawyer.practiceArea}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchArea =
        selectedArea === "All" || lawyer.practiceArea === selectedArea;

      const matchCity =
        selectedCity === "All Cities" || lawyer.city === selectedCity;

      return matchSearch && matchArea && matchCity;
    });
  }, [lawyers, search, selectedArea, selectedCity]);

  return (
    <>
      <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
      body { font-family: 'DM Sans', sans-serif; }
      @keyframes fade-up {
        from { opacity: 0; transform: translateY(16px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      .fade-up { animation: fade-up 0.5s ease both; }
      .card-grid > *:nth-child(1) { animation: fade-up 0.4s 0.05s ease both; }
      .card-grid > *:nth-child(2) { animation: fade-up 0.4s 0.10s ease both; }
      .card-grid > *:nth-child(3) { animation: fade-up 0.4s 0.15s ease both; }
      .card-grid > *:nth-child(4) { animation: fade-up 0.4s 0.20s ease both; }
      .card-grid > *:nth-child(5) { animation: fade-up 0.4s 0.25s ease both; }
      .card-grid > *:nth-child(6) { animation: fade-up 0.4s 0.30s ease both; }
    `}</style>

      <div
        className="min-h-screen"
        style={{ background: "#0a0a0a", color: "#e5e5e5" }}
      >

        <main className="lg:mt-16 mt-4 max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
          {/* Hero */}
          <div className="fade-up text-center max-w-xl mx-auto">
            <p
              className="text-[10px] font-bold uppercase tracking-[0.3em] mb-3"
              style={{ color: "#C2902D" }}
            >
              Verified Legal Professionals
            </p>
            <h1
              className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-3"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Find the Right Lawyer for Your Case
            </h1>
            <p className="text-sm text-neutral-500">
              Browse verified lawyers across Pakistan. Filter by specialization
              and city.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Search lawyer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-4 py-3 rounded-xl border border-neutral-800 bg-neutral-900 text-white outline-none focus:border-[#C2902D] transition-colors text-sm placeholder-neutral-600"
            />
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="px-4 py-3 rounded-xl border border-neutral-800 bg-neutral-900 text-white outline-none focus:border-[#C2902D] transition-colors text-sm cursor-pointer"
            >
              {PRACTICE_AREAS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="px-4 py-3 rounded-xl border border-neutral-800 bg-neutral-900 text-white outline-none focus:border-[#C2902D] transition-colors text-sm cursor-pointer"
            >
              {CITIES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          {/* Results count */}
          <p className="text-sm text-neutral-500">
            <span className="font-bold text-white">{filtered.length}</span>{" "}
            lawyers found
          </p>

          {/* States */}
          {loading && (
            <p className="text-center text-neutral-400 py-20">
              Loading lawyers…
            </p>
          )}
          {error && <p className="text-center text-red-500 py-10">{error}</p>}
          {!loading && filtered.length === 0 && (
            <div className="text-center py-24">
              <p className="text-5xl mb-4">⚖️</p>
              <p className="text-neutral-500 text-sm">No lawyers found.</p>
            </div>
          )}

          {/* Grid */}
          <div className="card-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((lawyer) => (
              <LawyerCard key={lawyer.id} lawyer={lawyer} />
            ))}
          </div>
        </main>
      </div>
    </>
  );
}

