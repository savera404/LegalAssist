"use client";

export function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="bg-white border border-stone-100 rounded-2xl p-6 flex flex-col gap-4 hover:shadow-sm transition-shadow">
      <div className="w-10 h-10 rounded-xl bg-stone-50 flex items-center justify-center text-stone-600">
        {icon}
      </div>
      <div>
        <p className="text-xs text-stone-400 font-medium tracking-wide uppercase mb-1">
          {label}
        </p>
        <p className="text-4xl font-light text-stone-900 tracking-tight">{value}</p>
      </div>
    </div>
  );
}
