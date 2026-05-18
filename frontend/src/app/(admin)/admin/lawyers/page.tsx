"use client";

import { getAllLawyers, verifyLawyer, Lawyer } from "@/lib/redux/slices/lawyerSlice";
import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { getImageUrl } from "@/utils/imageUtils";

// ─── Types ────────────────────────────────────────────────────────────────────

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function initials(first: string, last: string) {
  return `${first[0]}${last[0]}`.toUpperCase();
}

// ─── Icons (inline SVG) ───────────────────────────────────────────────────────

const IconSearch = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
);
const IconFilter = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);
const IconClose = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);
const IconCheck = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const IconShield = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);
const IconUser = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
  </svg>
);
const IconMail = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);
const IconPhone = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 3.08 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16.92z" />
  </svg>
);
const IconMapPin = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
  </svg>
);
const IconBriefcase = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <rect width="20" height="14" x="2" y="7" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);
const IconClock = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
  </svg>
);
const IconId = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <rect width="20" height="14" x="2" y="5" rx="2" /><path d="M16 10H8M12 14H8" />
  </svg>
);
const IconImage = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
  </svg>
);
const IconChevronRight = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

// ─── Lawyer Detail Modal ───────────────────────────────────────────────────────

function LawyerDetailModal({
  lawyer,
  onClose,
  onVerify,
}: {
  lawyer: Lawyer;
  onClose: () => void;
  onVerify: (id: string) => void;
}) {
  const [activeImg, setActiveImg] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const handleVerify = async () => {
    setVerifying(true);
    await new Promise((r) => setTimeout(r, 1200));
    onVerify(lawyer._id);
    setVerifying(false);
  };

  const InfoRow = ({
    icon,
    label,
    value,
  }: {
    icon: React.ReactNode;
    label: string;
    value: string;
  }) => (
    <div className="flex items-start gap-3 py-3 border-b border-neutral-800">
      <span className="text-[#C2902D] mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-neutral-500 uppercase tracking-widest font-medium mb-0.5">{label}</p>
        <p className="text-sm text-neutral-200 font-medium break-all">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-neutral-800 shadow-2xl"
        style={{ background: "#0f0f0f" }}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-neutral-800"
          style={{ background: "#0f0f0f" }}
        >
          <div className="flex items-center gap-3">
            <div
               className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-base shrink-0 overflow-hidden"
            style={{ background: "#C2902D22", border: "2px solid #C2902D55" }}
            >
                <span style={{ color: "#C2902D" }}> 
                {initials(lawyer.firstName, lawyer.lastName)}
                </span>
            </div>
            <div>
              <h2 className="text-white font-bold text-base leading-tight">
                {lawyer.firstName} {lawyer.lastName}
              </h2>
              <p className="text-xs text-neutral-400">{lawyer.practiceArea}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                lawyer.isVerified
                  ? "border-emerald-600 text-emerald-400 bg-emerald-950/40"
                  : "border-amber-700 text-amber-400 bg-amber-950/40"
              }`}
            >
              {lawyer.isVerified ? "Verified" : "Pending"}
            </span>
            <button
              onClick={onClose}
              className="text-neutral-400 hover:text-white transition-colors p-1"
            >
              <IconClose />
            </button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Personal Info */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#C2902D] mb-3 flex items-center gap-2">
              <IconUser /> Personal Information
            </h3>
            <div className="rounded-xl border border-neutral-800 overflow-hidden px-4">
              <InfoRow icon={<IconUser />} label="Full Name" value={`${lawyer.firstName} ${lawyer.lastName}`} />
              <InfoRow icon={<IconMail />} label="Email" value={lawyer.email} />
              <InfoRow icon={<IconPhone />} label="Phone" value={lawyer.phoneNumber} />
              <InfoRow icon={<IconMapPin />} label="City" value={lawyer.city} />
            </div>
          </section>

          {/* Professional Info */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#C2902D] mb-3 flex items-center gap-2">
              <IconBriefcase /> Professional Details
            </h3>
            <div className="rounded-xl border border-neutral-800 overflow-hidden px-4">
              <InfoRow icon={<IconBriefcase />} label="Practice Area" value={lawyer.practiceArea} />
              <InfoRow icon={<IconClock />} label="Experience" value={lawyer.experience} />
              <InfoRow icon={<IconId />} label="License Number" value={lawyer.licenseNumber} />
              <InfoRow icon={<IconId />} label="CNIC Number" value={lawyer.cnicNumber} />
            </div>
          </section>

          {/* Documents */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#C2902D] mb-3 flex items-center gap-2">
              <IconImage /> Uploaded Documents
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "CNIC Picture", src: getImageUrl(lawyer.cnicPicture) },
                { label: "License Picture", src: getImageUrl(lawyer.licensePicture) },
              ].map(({ label, src }) => (
                <button
                  key={label}
                  onClick={() => setActiveImg(src)}
                  className="group relative rounded-xl border border-neutral-800 overflow-hidden aspect-video bg-neutral-900 hover:border-[#C2902D] transition-colors"
                >
                  <img
                    src={src}
                    alt={label}
                    className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-end p-3 bg-gradient-to-t from-black/70">
                    <span className="text-xs font-semibold text-white">{label}</span>
                    <span className="text-[10px] text-neutral-400 mt-0.5">Click to enlarge</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Meta */}
          <div className="flex items-center justify-between text-xs text-neutral-500 border-t border-neutral-800 pt-4">
            <span>Registered: {formatDate(lawyer.createdAt)}</span>
            <span>T&C: {lawyer.terms ? "Accepted" : "Not Accepted"}</span>
          </div>

          {/* Verify Button */}
          {!lawyer.isVerified && (
            <button
              onClick={handleVerify}
              disabled={verifying}
              className="w-full py-3.5 rounded-xl font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 disabled:opacity-70"
              style={{ background: "#C2902D", color: "#000" }}
            >
              {verifying ? (
                <>
                  <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  Verifying…
                </>
              ) : (
                <>
                  <IconShield />
                  Verify This Lawyer
                </>
              )}
            </button>
          )}
          {lawyer.isVerified && (
            <div className="w-full py-3 rounded-xl border border-emerald-700 bg-emerald-950/30 flex items-center justify-center gap-2 text-emerald-400 text-sm font-semibold">
              <IconCheck /> Lawyer is Verified
            </div>
          )}
        </div>
      </div>

      {/* Image Lightbox */}
      {activeImg && (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center bg-black/95 p-6"
          onClick={() => setActiveImg(null)}
        >
          <img
            src={activeImg}
            alt="Document"
            className="max-w-full max-h-full rounded-xl border border-neutral-700 object-contain"
          />
          <button
            className="absolute top-4 right-4 text-neutral-400 hover:text-white"
            onClick={() => setActiveImg(null)}
          >
            <IconClose />
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Lawyer Card ──────────────────────────────────────────────────────────────

function LawyerCard({
  lawyer,
  onClick,
}: {
  lawyer: Lawyer;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="group relative cursor-pointer rounded-2xl border border-neutral-800 hover:border-[#C2902D]/60 transition-all duration-200 overflow-hidden p-5 flex flex-col gap-4"
      style={{ background: "#111111" }}
    >
      {/* Gold accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ background: "linear-gradient(90deg, transparent, #C2902D, transparent)" }}
      />

      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-base shrink-0 overflow-hidden"
            style={{ background: "#C2902D22", border: "2px solid #C2902D55" }}
          >
           
              <span style={{ color: "#C2902D" }}>
                {initials(lawyer.firstName, lawyer.lastName)}
              </span>
          </div>
          <div>
            <h3 className="text-white font-bold text-sm leading-tight">
              {lawyer.firstName} {lawyer.lastName}
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">{lawyer.practiceArea}</p>
          </div>
        </div>
        <span
          className={`shrink-0 text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full border ${
            lawyer.isVerified
              ? "border-emerald-700 text-emerald-400 bg-emerald-950/40"
              : "border-amber-700 text-amber-400 bg-amber-950/40"
          }`}
        >
          {lawyer.isVerified ? "Verified" : "Pending"}
        </span>
      </div>

      {/* Details */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-neutral-400">
          <IconMapPin />
          <span>{lawyer.city}</span>
        </div>
        <div className="flex items-center gap-1.5 text-neutral-400">
          <IconClock />
          <span>{lawyer.experience}</span>
        </div>
        <div className="flex items-center gap-1.5 text-neutral-400 col-span-2 truncate">
          <IconMail />
          <span className="truncate">{lawyer.email}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-neutral-800 pt-3">
        <span className="text-[10px] text-neutral-600">
          {formatDate(lawyer.createdAt)}
        </span>
        <span
          className="text-xs font-semibold flex items-center gap-1 group-hover:gap-2 transition-all"
          style={{ color: "#C2902D" }}
        >
          View Details <IconChevronRight />
        </span>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdminLawyersPage() {
  const { lawyers, loading, error } = useAppSelector((state) => state.lawyers);
  const [selected, setSelected] = useState<Lawyer | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "verified" | "pending">("all");
  const dispatch = useAppDispatch();
  const filtered = lawyers.filter((l) => {
    const matchSearch =
      `${l.firstName} ${l.lastName} ${l.email} ${l.city} ${l.practiceArea}`
        .toLowerCase()
        .includes(search.toLowerCase());
    const matchFilter =
      filter === "all" ||
      (filter === "verified" && l.isVerified) ||
      (filter === "pending" && !l.isVerified);
    return matchSearch && matchFilter;
  });

  const handleVerify = async (id: string) => {
    try {
      const updated = await dispatch(verifyLawyer(id)).unwrap();
      setSelected((prev) => (prev?._id === id ? updated : prev));
    } catch (err) {
      console.error("Failed to verify lawyer", err);
    }
  };

  const stats = {
    total: lawyers.length,
    verified: lawyers.filter((l) => l.isVerified).length,
    pending: lawyers.filter((l) => !l.isVerified).length,
  };

  const statusMessage = loading
    ? "Loading lawyer applications..."
    : error || null;

  useEffect(() => {
    dispatch(getAllLawyers());
  }, [dispatch]);

  return (
    <div className="min-h-screen" style={{ background: "#0a0a0a", color: "#e5e5e5" }}>
      {/* Top Nav */}
      <header
        className="sticky top-0 z-30 border-b border-neutral-800 px-6 py-4 flex items-center justify-between"
        style={{ background: "#0a0a0aee", backdropFilter: "blur(12px)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs"
            style={{ background: "#C2902D", color: "#000" }}
          >
            ⚖
          </div>
          <div>
            <span className="text-white font-bold text-base tracking-tight">LegalAdmin</span>
            <span className="hidden sm:inline text-neutral-500 text-xs ml-2">/ Lawyer Management</span>
          </div>
        </div>
        <div
          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-neutral-800"
          style={{ color: "#C2902D" }}
        >
          Admin Panel
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Page Title */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Lawyer <span style={{ color: "#C2902D" }}>Applications</span>
          </h1>
          <p className="text-neutral-400 text-sm mt-1">
            Review signup submissions and verify lawyer credentials.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Total", value: stats.total, color: "#C2902D" },
            { label: "Verified", value: stats.verified, color: "#34d399" },
            { label: "Pending", value: stats.pending, color: "#fbbf24" },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              className="rounded-xl border border-neutral-800 p-4 text-center"
              style={{ background: "#111" }}
            >
              <p className="text-2xl sm:text-3xl font-black" style={{ color }}>
                {value}
              </p>
              <p className="text-xs text-neutral-500 mt-0.5 uppercase tracking-widest font-medium">
                {label}
              </p>
            </div>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
              <IconSearch />
            </span>
            <input
              type="text"
              placeholder="Search by name, email, city, practice area…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-neutral-800 bg-neutral-900 text-sm text-white placeholder-neutral-600 outline-none focus:border-[#C2902D] transition-colors"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-neutral-500 hidden sm:block">
              <IconFilter />
            </span>
            {(["all", "verified", "pending"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize transition-all border ${
                  filter === f
                    ? "border-[#C2902D] text-black"
                    : "border-neutral-800 text-neutral-400 bg-neutral-900 hover:border-neutral-600"
                }`}
                style={filter === f ? { background: "#C2902D" } : {}}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {statusMessage ? (
          <div className="text-center py-20 text-neutral-600">
            <p className="text-4xl mb-3">⚖️</p>
            <p className="text-sm">{statusMessage}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-neutral-600">
            <p className="text-4xl mb-3">⚖️</p>
            <p className="text-sm">No lawyers match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((lawyer) => (
              <LawyerCard
                key={lawyer._id}
                lawyer={lawyer}
                onClick={() => setSelected(lawyer)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Detail Modal */}
      {selected && (
        <LawyerDetailModal
          lawyer={selected}
          onClose={() => setSelected(null)}
          onVerify={handleVerify}
        />
      )}
    </div>
  );
}