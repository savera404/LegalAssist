"use client";

import { useEffect, useState } from "react";
import {
  Complaint,
  ComplaintStatus,
  ComplaintsPageProps,
  STATUS_FILTERS,
  ComplaintCategory,
  ComplaintPriority,
} from "@/types/complaint";
import {
  IconPlus,
  IconSearch,
  IconFilter,
  IconAlert,
} from "@/utils/Icons";
import ComplaintCard from "@/components/complaint/ComplaintCard";
import ComplaintDetailModal from "@/components/complaint/ComplaintDetailModal";
import NewComplaintModal from "@/components/complaint/NewComplaintModal";
import ComplaintsStats from "@/components/complaint/ComplaintsStats";
import { getMyComplaints } from "@/lib/redux/slices/complaintSlice";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";

export default function ComplaintsPage({
  userRole = "client",
  userName = "Bilal Mehmood",
}: Partial<ComplaintsPageProps>) {
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | "All">(
    "All",
  );
  const dispatch = useAppDispatch();
  const complaints = useAppSelector((state) => state.complaints.complaints);

  // Only show complaints filed by this user

  // Apply search + status filter
  const filtered = complaints.filter((c) => {
   const matchSearch = `${c.subject} ${c.category} ${c.againstUser?.firstName} ${c.againstUser?.lastName}`
     .toLowerCase()
     .includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  
    console.log(complaints);
  
    useEffect(() => {
      dispatch(getMyComplaints());
    }, [dispatch]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { font-family: 'DM Sans', sans-serif; }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fade-up 0.45s ease both; }
        .card-stagger > *:nth-child(1) { animation: fade-up 0.4s 0.05s ease both; }
        .card-stagger > *:nth-child(2) { animation: fade-up 0.4s 0.10s ease both; }
        .card-stagger > *:nth-child(3) { animation: fade-up 0.4s 0.15s ease both; }
        .card-stagger > *:nth-child(4) { animation: fade-up 0.4s 0.20s ease both; }
        .card-stagger > *:nth-child(5) { animation: fade-up 0.4s 0.25s ease both; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0a0a0a; }
        ::-webkit-scrollbar-thumb { background: #C2902D44; border-radius: 4px; }
      `}</style>

      <div
        className="min-h-screen lg:mt-16 mt-4"
        style={{ background: "#0a0a0a", color: "#e5e5e5" }}
      >
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-7">
          {/* ── Page Title + CTA ──────────────────────────────────────── */}
          <div className="fade-up flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p
                className="text-[10px] uppercase tracking-[0.3em] font-bold mb-2"
                style={{ color: "#C2902D" }}
              >
                Dispute Management
              </p>
              <h1
                className="text-2xl sm:text-3xl font-bold text-white"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                My <span style={{ color: "#C2902D" }}>Complaints</span>
              </h1>
              <p className="text-neutral-500 text-sm mt-1">
                Track and manage the complaints you have filed.
              </p>
            </div>
          </div>

          {/* ── Stats ─────────────────────────────────────────────────── */}
          <div className="fade-up">
            <ComplaintsStats complaints={complaints} />
          </div>

          {/* ── Search + Status Filter ────────────────────────────────── */}
          <div className="fade-up flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600">
                <IconSearch />
              </span>
              <input
                type="text"
                placeholder="Search by subject, category, name…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-800 bg-neutral-900 text-sm text-white placeholder-neutral-600 outline-none focus:border-[#C2902D] transition-colors"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0 overflow-x-auto">
              <span className="text-neutral-600 shrink-0">
                <IconFilter />
              </span>
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s as ComplaintStatus | "All")}
                  className="shrink-0 px-3 py-2 rounded-xl text-[11px] font-semibold border transition-all"
                  style={{
                    background: statusFilter === s ? "#C2902D" : "#161616",
                    borderColor: statusFilter === s ? "#C2902D" : "#2a2a2a",
                    color: statusFilter === s ? "#000" : "#888",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* ── Results count ─────────────────────────────────────────── */}
          <p className="text-sm text-neutral-600">
            <span className="text-white font-semibold">{filtered.length}</span>{" "}
            complaint
            {filtered.length !== 1 ? "s" : ""} found
          </p>

          {/* ── Cards Grid ────────────────────────────────────────────── */}
          {filtered.length === 0 ? (
            <div className="text-center py-24 fade-up">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{
                  background: "#C2902D15",
                  border: "1px solid #C2902D33",
                }}
              >
                <IconAlert />
              </div>
              <p className="text-white font-semibold mb-1">
                No complaints found
              </p>
              <p className="text-neutral-600 text-sm">
                {search || statusFilter !== "All"
                  ? "Try adjusting your search or filters."
                  : "You haven't filed any complaints yet."}
              </p>
              {!search && statusFilter === "All" && (
                <button
                  onClick={() => setShowNewModal(true)}
                  className="mt-4 text-sm font-bold flex items-center gap-1 mx-auto"
                  style={{ color: "#C2902D" }}
                >
                  <IconPlus /> File your first complaint
                </button>
              )}
            </div>
          ) : (
            <div className="card-stagger grid sm:grid-cols-2 gap-4">
              {filtered.map((c) => (
                <ComplaintCard
                  key={c._id}
                  complaint={c}
                  onClick={() => setSelectedComplaint(c)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* ── Modals ────────────────────────────────────────────────────── */}
      {/* {showNewModal && (
        <NewComplaintModal
          userRole={userRole as UserRole}
          onClose={() => setShowNewModal(false)}
          onSubmit={handleNewComplaint}
        />
      )} */}
      {selectedComplaint && (
        <ComplaintDetailModal
          complaint={selectedComplaint}
          onClose={() => setSelectedComplaint(null)}
        />
      )}
    </>
  );
}
