import React from "react";
import { Loader2 } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="fixed inset-0 bg-[#F8FAFC]/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-3 select-none">
      <Loader2 className="w-9 h-9 text-purple-600 animate-spin" />
      <p className="text-xs font-mono tracking-widest text-slate-400 uppercase">
        Loading Page...
      </p>
    </div>
  );
}
