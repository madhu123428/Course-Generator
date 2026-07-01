"use client";

import React, { useState, useEffect } from "react";
import { UserButton, useUser } from "@clerk/nextjs";
import { useRouter, usePathname } from "next/navigation";
import { getUserCourses } from "@/app/actions/course";
import { 
  Home as HomeIcon, 
  Layers, 
  Shield, 
  User 
} from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useUser();
  const [courseCount, setCourseCount] = useState(0);
  const limit = 5;

  const fetchCoursesCount = async () => {
    if (!user?.id) return;
    try {
      const courses = await getUserCourses(user.id);
      setCourseCount(courses.length);
    } catch (err) {
      console.error("Failed to fetch sidebar course count:", err);
    }
  };

  useEffect(() => {
    fetchCoursesCount();
  }, [user?.id]);

  useEffect(() => {
    window.addEventListener("course-updated", fetchCoursesCount);
    return () => {
      window.removeEventListener("course-updated", fetchCoursesCount);
    };
  }, [user?.id]);

  const progressPercent = Math.min((courseCount / limit) * 100, 100);

  // Determine active tab based on path
  let activeTab: "home" | "explore" | "upgrade" | "profile" = "home";
  if (pathname.startsWith("/dashboard/explore")) {
    activeTab = "explore";
  } else if (pathname.startsWith("/dashboard/upgrade")) {
    activeTab = "upgrade";
  } else if (pathname.startsWith("/dashboard/profile")) {
    activeTab = "profile";
  }

  return (
    <div className="min-h-screen w-full flex bg-[#F8FAFC] text-slate-800 font-sans select-none">
      
      {/* ================= LEFT SIDEBAR ================= */}
      <aside className="w-64 bg-white border-r border-slate-200/60 flex flex-col justify-between p-6 shrink-0">
        <div className="space-y-8">
          {/* Logo & Branding */}
          <div className="flex items-center gap-2 px-2">
            <div className="relative w-8 h-8 flex items-center justify-center">
              <svg className="w-7 h-7 text-purple-600" viewBox="0 0 100 100" fill="currentColor">
                <path d="M20,50 C20,30 35,15 50,15 C65,15 80,30 80,50 C80,70 65,85 50,85 C35,85 20,70 20,50 Z" opacity="0.15" />
                <path d="M35,50 C35,38 45,28 55,28 C65,28 75,38 75,50 C75,62 65,72 55,72 C45,72 35,62 35,50 Z" opacity="0.6" />
                <path d="M15,60 C25,40 40,25 60,25 C75,25 85,38 85,55 C85,68 75,78 60,78 C40,78 25,68 15,60 Z" fillRule="evenodd" />
              </svg>
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800">
              Course IQ
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <button
              onClick={() => router.push("/dashboard")}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === "home"
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <HomeIcon className="w-5 h-5" />
              Home
            </button>

            <button
              onClick={() => router.push("/dashboard/explore")}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === "explore"
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Layers className="w-5 h-5" />
              Explore
            </button>

            <button
              onClick={() => router.push("/dashboard/upgrade")}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === "upgrade"
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Shield className="w-5 h-5" />
              Upgrade
            </button>

            <button
              onClick={() => router.push("/dashboard/profile")}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === "profile"
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <User className="w-5 h-5" />
              Profile
            </button>
          </nav>
        </div>

        {/* Dynamic Progress Tracker / Premium Widget */}
        <div className="px-2 select-none">
          {user?.unsafeMetadata?.isPremium === true ? (
            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-2xl p-4 space-y-2 shadow-md shadow-purple-100 animate-in fade-in duration-300">
              <div className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-purple-100" />
                <span className="text-[10px] font-black uppercase tracking-wider">Premium Active</span>
              </div>
              <p className="text-[9px] text-purple-100 font-medium leading-relaxed">
                You have unlocked unlimited AI course generation!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Progress Track */}
              <div className="w-full h-1.5 bg-purple-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#7C3AED] rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-800">
                  {courseCount} Out of {limit} Course{courseCount !== 1 ? "s" : ""} created
                </p>
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                  Upgrade your plan for unlimited course generation
                </p>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ================= RIGHT MAIN AREA ================= */}
      <div className="flex-1 flex flex-col min-h-screen">
        
        {/* Top Header Row */}
        <header className="h-16 bg-white border-b border-slate-200/60 px-8 flex items-center justify-between shrink-0">
          {/* Wave Brand/Topic Icon representation */}
          <div className="relative w-8 h-8 flex items-center justify-center">
            <svg className="w-7 h-7 text-purple-600" viewBox="0 0 100 100" fill="currentColor">
              <path d="M20,50 C20,30 35,15 50,15 C65,15 80,30 80,50 C80,70 65,85 50,85 C35,85 20,70 20,50 Z" opacity="0.15" />
              <path d="M35,50 C35,38 45,28 55,28 C65,28 75,38 75,50 C75,62 65,72 55,72 C45,72 35,62 35,50 Z" opacity="0.6" />
              <path d="M15,60 C25,40 40,25 60,25 C75,25 85,38 85,55 C85,68 75,78 60,78 C40,78 25,68 15,60 Z" />
            </svg>
          </div>
          <div className="flex items-center justify-center p-0.5 rounded-full border border-slate-200 bg-slate-50">
            <UserButton />
          </div>
        </header>

        {/* Content Display Panel */}
        <main className="flex-1 p-10 overflow-y-auto">
          {children}
        </main>
      </div>

    </div>
  );
}
