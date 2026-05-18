import { Complaint } from "@/types/complaint";

interface Props {
  complaints: Complaint[];
}

export default function   ComplaintsStats({ complaints }: Props) {
  const stats = [
    {
      label: "Total",
      value: complaints.length,
      color: "#C2902D",
    },
    {
      label: "Pending",
      value: complaints.filter((c) => c.status === "Pending").length,
      color: "#fbbf24",
    },
    {
      label: "Under Review",
      value: complaints.filter((c) => c.status === "Under Review").length,
      color: "#60a5fa",
    },
    {
      label: "Resolved",
      value: complaints.filter((c) => c.status === "Resolved").length,
      color: "#34d399",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map(({ label, value, color }) => (
        <div
          key={label}
          className="rounded-2xl border border-neutral-800 p-4 relative overflow-hidden"
          style={{ background: "#111" }}
        >
          {/* Top color accent line */}
          <div
            className="absolute top-0 left-0 right-0 h-px"
            style={{
              background: `linear-gradient(90deg, transparent, ${color}66, transparent)`,
            }}
          />
          <p className="text-2xl font-black mb-0.5" style={{ color }}>
            {value}
          </p>
          <p className="text-[10px] text-neutral-600 uppercase tracking-widest font-medium">
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}
