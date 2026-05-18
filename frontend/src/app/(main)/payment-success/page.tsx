"use client";

import { useRouter } from "next/navigation";
import { CheckCircle, MessageSquare, ArrowRight } from "lucide-react";

export default function PaymentSuccess() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#111009] to-[#0d0c09] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        {/* Success Icon with Glow */}
        <div className="relative mb-8 inline-block">
          <div className="absolute inset-0 bg-[#22c55e] blur-3xl opacity-20 animate-pulse"></div>
          <div className="w-24 h-24 bg-[#22c55e]/10 border-2 border-[#22c55e]/50 rounded-full flex items-center justify-center relative z-10 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
            <CheckCircle size={48} className="text-[#22c55e]" />
          </div>
        </div>

        {/* Text Content */}
        <h1 className="text-3xl font-extrabold text-[#e8d5b0] mb-3 tracking-tight">
          Payment Successful!
        </h1>
        <p className="text-[#8B7355] text-lg mb-10 leading-relaxed">
          Your transaction has been processed safely. Your consultation chat is
          now fully unlocked.
        </p>

        {/* Action Buttons */}
        <div className="space-y-4">
          <button
            onClick={() => router.push("/chat")}
            className="w-full flex items-center justify-center gap-2 bg-[#c9a84c] hover:bg-[#d4a03d] text-black font-bold py-4 rounded-xl transition-all active:scale-95 shadow-xl shadow-[#C2902D]/10 group"
          >
            <MessageSquare size={18} />
            Return to Chat
            <ArrowRight
              size={18}
              className="group-hover:translate-x-1 transition-transform"
            />
          </button>
        </div>

        {/* Transaction Footer */}
        <div className="mt-12 pt-8 border-t border-[rgba(194,144,45,0.1)]">
          <p className="text-[10px] text-[#8B7355] uppercase tracking-[0.2em] font-bold">
            Secure Payment Powered by Safepay
          </p>
        </div>
      </div>
    </div>
  );
}
