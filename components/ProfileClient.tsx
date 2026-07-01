"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import { Course } from "@/db/schema";
import { 
  BookOpen, 
  Clock, 
  GraduationCap, 
  Calendar, 
  Mail, 
  LogOut, 
  Award,
  ArrowRight,
  UserCheck
} from "lucide-react";

interface ClerkUserInfo {
  username: string;
  email: string;
  joinedDate: string;
  firstName: string;
  lastName: string;
  imageUrl?: string;
}

// Stable Unsplash images matching category as a fallback
const categoryImages: Record<string, string> = {
  programming: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?q=80&w=800&auto=format&fit=crop",
  health: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop",
  creative: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=800&auto=format&fit=crop",
  default: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop"
};

interface Props {
  clerkUser: ClerkUserInfo;
  profile: any;
  courses: Course[];
}

export default function ProfileClient({ clerkUser, courses }: Props) {
  const router = useRouter();
  const { signOut } = useClerk();
  
  // Local states
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Compute total completed chapters across all courses
  const totalCompletedChapters = courses.reduce((sum, course) => {
    const list = Array.isArray(course.completedChapters) 
      ? (course.completedChapters as number[]) 
      : [];
    return sum + list.length;
  }, 0);

  // Handle Logout Confirmation
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await signOut();
      router.push("/");
    } catch (err) {
      console.error("Logout execution failed:", err);
      router.push("/");
    } finally {
      setIsLoggingOut(false);
      setShowLogoutModal(false);
    }
  };

  const displayName = `${clerkUser.firstName} ${clerkUser.lastName || ""}`.trim() || clerkUser.username;
  const userInitial = displayName.charAt(0).toUpperCase();

  return (
    <div className="space-y-8 font-sans max-w-4xl mx-auto">
      
      {/* ================= PROFILE CARD HEADER ================= */}
      <div className="bg-white border border-slate-200/60 rounded-3xl p-6 md:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col md:flex-row items-center gap-6 select-none">
        
        {/* Profile Image / Initial Circle */}
        <div className="w-24 h-24 rounded-full overflow-hidden bg-orange-500 flex items-center justify-center text-white text-3xl font-extrabold border-4 border-solid border-purple-50 shadow-sm shrink-0">
          {clerkUser.imageUrl ? (
            <img src={clerkUser.imageUrl} alt={displayName} className="w-full h-full object-cover" />
          ) : (
            <span>{userInitial}</span>
          )}
        </div>

        {/* User Account Details */}
        <div className="space-y-3.5 text-center md:text-left flex-1">
          <div className="space-y-1">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight flex flex-col md:flex-row md:items-center gap-2">
              {displayName}
              <span className="inline-flex items-center gap-1 self-center text-[10px] font-extrabold text-[#7C3AED] bg-purple-50 border border-solid border-purple-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                <UserCheck className="w-3 h-3 text-[#7C3AED]" />
                Active Student
              </span>
            </h2>
            <p className="text-sm font-semibold text-slate-500">@{clerkUser.username}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-2 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-slate-400" />
              {clerkUser.email}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              Joined {clerkUser.joinedDate}
            </span>
          </div>
        </div>
      </div>

      {/* ================= METRIC CARDS GRID ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 select-none">
        
        {/* Total Courses Stats */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-[#7C3AED] flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-900">{courses.length}</p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Courses Created</p>
          </div>
        </div>

        {/* Chapters Completed Stats */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-900">{totalCompletedChapters}</p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Chapters Completed</p>
          </div>
        </div>
      </div>

      {/* ================= RECENT ACTIVITY SECTION ================= */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 tracking-tight select-none">Recent Course Activity</h3>
        
        {courses.length === 0 ? (
          /* Empty State */
          <div className="bg-white border border-slate-200/60 rounded-3xl p-8 text-center text-slate-400 text-sm select-none">
            No active courses generated yet.
          </div>
        ) : (
          /* Recent Courses List */
          <div className="space-y-4">
            {courses.slice(0, 3).map((course) => {
              const layout = course.layout as any;
              const completedList = Array.isArray(course.completedChapters) 
                ? (course.completedChapters as number[]) 
                : [];
              const progressPercent = course.chaptersCount > 0
                ? Math.round((completedList.length / course.chaptersCount) * 100)
                : 0;

              const coverImage = layout?.coverImage || categoryImages[course.category.toLowerCase()] || categoryImages["default"];

              return (
                <div 
                  key={course.id}
                  className="bg-white border border-slate-200/60 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_2px_6px_rgba(0,0,0,0.01)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.03)] transition-all"
                >
                  {/* Left: Thumbnail & Details */}
                  <div className="flex flex-col sm:flex-row items-center gap-4 flex-1 w-full">
                    {/* Thumbnail */}
                    <div className="w-full sm:w-28 aspect-[16/9] sm:h-16 relative overflow-hidden bg-slate-50 rounded-xl shrink-0 border border-slate-100 select-none">
                      <img src={coverImage} alt={course.name} className="w-full h-full object-cover" />
                    </div>
                    {/* Course Title and Progress Track */}
                    <div className="space-y-2 flex-1 min-w-0 w-full text-center sm:text-left">
                      <h4 className="font-extrabold text-sm text-slate-900 tracking-tight truncate">
                        {course.name}
                      </h4>
                      
                      <div className="flex items-center justify-center sm:justify-start gap-4">
                        {/* Progress Bar */}
                        <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-solid border-slate-50 shrink-0">
                          <div 
                            className={`h-full transition-all duration-300 ${
                              progressPercent === 100 ? "bg-emerald-500" : "bg-[#7C3AED]"
                            }`} 
                            style={{ width: `${progressPercent}%` }} 
                          />
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">
                          {progressPercent === 100 ? "Completed ✓" : `${progressPercent}% complete`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <button
                    type="button"
                    onClick={() => router.push(`/create-course/${course.courseId}`)}
                    className="w-full sm:w-auto border border-solid border-slate-200 hover:border-slate-350 bg-white text-slate-650 hover:text-slate-800 rounded-xl px-4 py-2 flex items-center justify-center gap-1.5 text-xs font-extrabold transition-all cursor-pointer shrink-0 active:scale-[0.98] outline-none"
                  >
                    Resume
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= LOGOUT ACTION ROW ================= */}
      <div className="pt-6 border-t border-solid border-slate-200/80 flex justify-center md:justify-start select-none">
        <button
          type="button"
          onClick={() => setShowLogoutModal(true)}
          className="bg-red-50 hover:bg-red-100 text-red-600 rounded-xl px-5 py-3 text-xs font-extrabold transition-all cursor-pointer border-0 outline-none flex items-center gap-2 active:scale-[0.98] shadow-sm shadow-red-50"
        >
          <LogOut className="w-4 h-4 text-red-600" />
          Sign Out of Account
        </button>
      </div>

      {/* ================= CONFIRMATION LOGOUT MODAL OVERLAY ================= */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 select-none animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 border-solid rounded-3xl p-6 max-w-sm w-full space-y-5 shadow-2xl animate-in zoom-in-95 duration-200">
            
            <div className="space-y-2">
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Sign Out?
              </h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                Are you sure you want to log out of your Course IQ account? You will need to sign back in to access your course generator curriculum panels and quizzes.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 border-solid">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                disabled={isLoggingOut}
                className="border border-slate-200 border-solid hover:border-slate-350 bg-white text-slate-700 rounded-xl px-4 py-2 text-xs font-extrabold transition-all cursor-pointer outline-none disabled:opacity-50"
              >
                Cancel
              </button>
              
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="bg-red-650 hover:bg-red-700 text-black rounded-xl px-4 py-2 text-xs font-extrabold transition-all cursor-pointer shadow-sm shadow-red-100 outline-none flex items-center gap-1.5 disabled:opacity-50 border-0"
              >
                {isLoggingOut ? "Signing out..." : "Yes, Logout"}
              </button>
            </div>
            
          </div>
        </div>
      )}

    </div>
  );
}
