import { Suspense } from "react";
import { getAllCoursesWithCreators } from "@/app/actions/course";
import ExploreClient from "@/components/ExploreClient";

export default async function ExplorePage() {
  return (
    <div className="space-y-8 font-sans">
      
      {/* ================= PUBLIC EXPLORE VIEW ================= */}
      {/* Suspends slow database calls, streaming loading skeletons until finished */}
      <Suspense fallback={<ExploreListSkeleton />}>
        <ExploreContainer />
      </Suspense>
    </div>
  );
}

// Suspended Database Loader Component
async function ExploreContainer() {
  const allCourses = await getAllCoursesWithCreators();

  return (
    <ExploreClient initialCourses={allCourses as any} />
  );
}

// Skeletons Loader component replicating public course cards
function ExploreListSkeleton() {
  return (
    <div className="space-y-8">
      {/* Header Skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-pulse select-none">
        <div className="space-y-2">
          <div className="w-48 h-7 bg-slate-200 rounded" />
          <div className="w-72 h-4 bg-slate-100 rounded" />
        </div>
        <div className="w-full md:w-80 h-10 bg-slate-100 rounded-xl" />
      </div>

      {/* Grid Cards Pulse Loader */}
      <div className="grid grid-cols-1 gap-6 animate-pulse select-none">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white border border-slate-200/60 rounded-2xl overflow-hidden flex flex-col md:flex-row min-h-[178px]">
            {/* Left Image Placeholder */}
            <div className="w-full md:w-52 h-44 md:h-auto md:shrink-0 bg-slate-100/70" />
            
            {/* Right Card Placeholder */}
            <div className="flex-1 p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="w-24 h-4 bg-slate-100 rounded-full border border-solid border-slate-100" />
                  <div className="w-20 h-4 bg-slate-100 rounded" />
                </div>
                <div className="w-2/3 h-5 bg-slate-100 rounded" />
                <div className="w-full h-3 bg-slate-50 rounded" />
                <div className="w-full h-1.5 bg-slate-100 rounded-full" />
                <div className="w-3/4 h-3 bg-slate-50 rounded" />
              </div>
              <div className="flex items-center justify-end border-t border-slate-100 border-solid pt-4">
                <div className="w-28 h-8 bg-slate-200 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
