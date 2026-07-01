import React from "react";
import { Loader2 } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="w-full min-h-[50vh] flex flex-col items-center justify-center gap-3 select-none">
      <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
      <p className="text-xs font-mono tracking-widest text-slate-400 uppercase">
        Loading Dashboard...
      </p>
    </div>
  );
}
