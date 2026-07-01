import { Suspense } from "react";
import Link from "next/link";
import { auth, currentUser } from "@clerk/nextjs/server";
import { getUserByUsername } from "@/app/actions/user";
import { getUserCourses } from "@/app/actions/course";
import DashboardClient from "@/components/DashboardClient";

export default async function DashboardPage() {
  const { userId } = await auth();
  
  if (!userId) {
    return null;
  }

  const clerkUser = await currentUser();
  const name = clerkUser?.username || clerkUser?.emailAddresses[0]?.emailAddress.split("@")[0] || "User";
  
  const displayGreeting = clerkUser?.firstName
    ? `${clerkUser.firstName} ${clerkUser.lastName || ""}`.trim()
    : name;

  return (
    <div className="space-y-10 font-sans">
      
      {/* ================= HEADER ROW ================= */}
      {/* Renders instantly on client-side paint */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Hello,<span className="text-slate-950 ml-1.5">{displayGreeting}</span>
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Create new course with AI, Share with friends and Earn from it
          </p>
        </div>

        {/* + Create AI Course Button */}
        <Link
          href="/create-course"
          className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold px-5 py-3 rounded-lg shadow-sm active:scale-[0.98] transition-all flex items-center gap-1.5 shrink-0 select-none"
        >
          + Create AI Course
        </Link>
      </div>

      {/* ================= COURSES DISPLAY VIEW ================= */}
      {/* Suspends slow database calls, streaming loading skeletons until finished */}
      <Suspense fallback={<CoursesListSkeleton />}>
        <CoursesContainer userId={userId} name={name} />
      </Suspense>
    </div>
  );
}

// Suspended Database Loader Component
async function CoursesContainer({ userId, name }: { userId: string; name: string }) {
  const [profile, userCourses] = await Promise.all([
    getUserByUsername(name),
    getUserCourses(userId)
  ]);

  return (
    <DashboardClient
      initialCourses={userCourses as any}
      profile={profile}
      displayGreeting=""
    />
  );
}

// Skeletons Loader component replicating real course cards
function CoursesListSkeleton() {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-slate-800 tracking-tight">
        Your AI Courses
      </h2>
      <div className="grid grid-cols-1 gap-6 animate-pulse select-none">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white border border-slate-200/60 rounded-2xl overflow-hidden flex flex-col md:flex-row min-h-[178px]">
            {/* Left Image Placeholder */}
            <div className="w-full md:w-52 h-44 md:h-auto md:shrink-0 bg-slate-100/70" />
            
            {/* Right Card Placeholder */}
            <div className="flex-1 p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-4 bg-slate-100 rounded-full border border-solid border-slate-100" />
                    <div className="w-16 h-3 bg-slate-50 rounded" />
                  </div>
                  <div className="w-20 h-4 bg-slate-100 rounded" />
                </div>
                <div className="w-2/3 h-5 bg-slate-100 rounded" />
                <div className="w-full h-3 bg-slate-50 rounded" />
                <div className="w-full h-1.5 bg-slate-100 rounded-full" />
                <div className="w-3/4 h-3 bg-slate-50 rounded" />
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 border-solid pt-4">
                <div className="w-28 h-8 bg-slate-100 rounded-lg border border-solid border-slate-100" />
                <div className="w-28 h-8 bg-slate-200 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
