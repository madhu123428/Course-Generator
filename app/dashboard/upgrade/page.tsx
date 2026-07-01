"use client";

import React, { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Shield, Sparkles, Loader2, Check } from "lucide-react";

export default function UpgradePage() {
  const { user, isLoaded } = useUser();
  const [loadingAction, setLoadingAction] = useState<"upgrade" | "downgrade" | null>(null);

  if (!isLoaded || !user) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-slate-400 font-sans">
        <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
      </div>
    );
  }

  const isPremium = user.unsafeMetadata?.isPremium === true;

  const handleUpgrade = async () => {
    try {
      setLoadingAction("upgrade");
      await user.update({
        unsafeMetadata: {
          isPremium: true
        }
      });
      // Dispatch layout event to update sidebar
      window.dispatchEvent(new Event("course-updated"));
    } catch (err) {
      console.error("Upgrade action failed:", err);
      alert("Upgrade failed. Please try again.");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDowngrade = async () => {
    try {
      setLoadingAction("downgrade");
      await user.update({
        unsafeMetadata: {
          isPremium: false
        }
      });
      // Dispatch layout event to update sidebar
      window.dispatchEvent(new Event("course-updated"));
    } catch (err) {
      console.error("Downgrade action failed:", err);
      alert("Downgrade failed. Please try again.");
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="space-y-1 select-none">
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Upgrade Plan</h2>
        <p className="text-sm text-slate-505 font-medium text-slate-500">Select a subscription plan to unlock unlimited AI courses.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl pt-4">
        
        {/* Free Plan */}
        <div className="bg-white border border-slate-200 border-solid p-6 rounded-3xl space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-slate-800">Free Plan</h3>
            <p className="text-3xl font-extrabold text-slate-950">$0</p>
            <ul className="text-xs text-slate-500 space-y-2.5">
              <li className="flex items-center gap-1.5 font-medium">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                5 Course Limit
              </li>
              <li className="flex items-center gap-1.5 font-medium">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                Standard AI Generation
              </li>
              <li className="flex items-center gap-1.5 font-medium">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                Share with friends
              </li>
            </ul>
          </div>
          
          {isPremium ? (
            <button 
              type="button"
              onClick={handleDowngrade}
              disabled={loadingAction !== null}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-750 font-extrabold text-xs py-3 rounded-xl transition-all cursor-pointer mt-6 border-0 flex items-center justify-center gap-1"
            >
              {loadingAction === "downgrade" ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-650" />
              ) : (
                "Downgrade to Free"
              )}
            </button>
          ) : (
            <button 
              className="w-full bg-slate-50 text-slate-400 font-extrabold text-xs py-3 rounded-xl cursor-not-allowed mt-6 border-0 animate-in fade-in duration-300" 
              disabled
            >
              Current Plan
            </button>
          )}
        </div>

        {/* Pro Wizard Plan */}
        <div className="bg-white border border-purple-200 border-solid p-6 rounded-3xl space-y-4 relative overflow-hidden shadow-md flex flex-col justify-between">
          <div className="absolute top-4 right-4 bg-purple-100 text-[#7C3AED] text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider select-none">
            POPULAR
          </div>
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-1.5">
              Pro Wizard
              <Sparkles className="w-4.5 h-4.5 text-[#7C3AED]" />
            </h3>
            <p className="text-3xl font-extrabold text-slate-950">
              $9.99<span className="text-xs text-slate-400 font-normal">/mo</span>
            </p>
            <ul className="text-xs text-slate-500 space-y-2.5">
              <li className="flex items-center gap-1.5 font-medium">
                <Check className="w-4 h-4 text-[#7C3AED] shrink-0" />
                Unlimited Courses
              </li>
              <li className="flex items-center gap-1.5 font-medium">
                <Check className="w-4 h-4 text-[#7C3AED] shrink-0" />
                High Speed Edge AI generation
              </li>
              <li className="flex items-center gap-1.5 font-medium">
                <Check className="w-4 h-4 text-[#7C3AED] shrink-0" />
                24/7 Dedicated Wizard support
              </li>
            </ul>
          </div>
          
          {isPremium ? (
            <button 
              className="w-full bg-[#7C3AED]/10 text-[#7C3AED] font-extrabold text-xs py-3 rounded-xl cursor-not-allowed mt-6 border-0 flex items-center justify-center gap-1.5 animate-in fade-in duration-300" 
              disabled
            >
              <Shield className="w-4 h-4 text-[#7C3AED]" />
              Current Plan (Pro Active)
            </button>
          ) : (
            <button 
              type="button"
              onClick={handleUpgrade}
              disabled={loadingAction !== null}
              className="w-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-extrabold text-xs py-3 rounded-xl active:scale-[0.98] transition-all cursor-pointer mt-6 border-0 flex items-center justify-center gap-1"
            >
              {loadingAction === "upgrade" ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                "Upgrade Now"
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
