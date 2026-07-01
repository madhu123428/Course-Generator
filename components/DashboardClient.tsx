"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAndCacheCourseThumbnail, deleteCourseAction } from "@/app/actions/course";
import { Course } from "@/db/schema";
import { 
  BookOpen, 
  Clock, 
  GraduationCap, 
  Video, 
  FolderHeart, 
  Palette, 
  Laptop, 
  MoreVertical, 
  Trash2
} from "lucide-react";

interface Chapter {
  chapterNumber: number;
  chapterName: string;
  about: string;
  duration: string;
}

interface CourseLayout {
  courseName: string;
  courseDescription: string;
  difficulty: string;
  duration: string;
  chapters: Chapter[];
  coverImage?: string;
}

// Stable Unsplash images matching category as a fallback
const categoryImages: Record<string, string> = {
  programming: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?q=80&w=800&auto=format&fit=crop",
  health: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop",
  creative: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=800&auto=format&fit=crop",
  default: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop"
};

interface Props {
  initialCourses: Course[];
  profile: any;
  displayGreeting: string;
}

export default function DashboardClient({ initialCourses }: Props) {
  const router = useRouter();
  const [coursesList, setCoursesList] = useState<Course[]>(initialCourses);
  const [outlineCourse, setOutlineCourse] = useState<Course | null>(null);
  const [deleteCourse, setDeleteCourse] = useState<Course | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleCourseDeleted = (courseId: string) => {
    setCoursesList((prev) => prev.filter((c) => c.courseId !== courseId));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteCourse) return;
    try {
      setIsDeleting(true);
      await deleteCourseAction(deleteCourse.courseId);
      handleCourseDeleted(deleteCourse.courseId);
      setDeleteCourse(null);
      // Dispatch update event for layout widget
      window.dispatchEvent(new Event("course-updated"));
    } catch (err) {
      console.error("Failed to delete course:", err);
      alert("Failed to delete course. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-slate-800 tracking-tight">
        Your AI Courses
      </h2>

      {coursesList.length === 0 ? (
        /* Empty State */
        <div className="w-full h-64 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center p-6 text-center gap-4 bg-white">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-extrabold text-sm text-slate-800">No courses generated yet</h3>
            <p className="text-xs text-slate-500 max-w-sm">
              Get started by clicking the button above to generate your first AI course curriculum layout.
            </p>
          </div>
        </div>
      ) : (
        /* 3-Column Grid matching Explore page */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {coursesList.map((course) => (
            <DashboardCourseCard
              key={course.id}
              course={course}
              router={router}
              onViewOutline={() => setOutlineCourse(course)}
              onDelete={() => setDeleteCourse(course)}
            />
          ))}
        </div>
      )}

      {/* Syllabus Outline Modal Dialog Overlay (Rendered at root for stacking context) */}
      {outlineCourse && (
        <SyllabusOutlineModal
          course={outlineCourse}
          onClose={() => setOutlineCourse(null)}
        />
      )}

      {/* Confirmation Delete Dialog Modal (Rendered at root for stacking context) */}
      {deleteCourse && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 select-none animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 border-solid rounded-3xl p-6 max-w-sm w-full space-y-5 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="space-y-2">
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Delete Course?
              </h3>
              <p className="text-xs text-slate-505 font-medium leading-relaxed text-slate-500">
                Are you sure you want to delete <strong className="text-slate-800">"{deleteCourse.name}"</strong>? This will permanently erase the course data, cached chapters, and quizzes. This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 border-solid">
              <button
                type="button"
                onClick={() => setDeleteCourse(null)}
                disabled={isDeleting}
                className="border border-slate-200 border-solid hover:border-slate-350 bg-white text-slate-700 rounded-xl px-4 py-2 text-xs font-extrabold transition-all cursor-pointer outline-none disabled:opacity-50"
              >
                Cancel
              </button>
              
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="bg-red-650 hover:bg-red-700 text-black rounded-xl px-4 py-2 text-xs font-extrabold transition-all cursor-pointer shadow-sm shadow-red-100 outline-none flex items-center gap-1.5 disabled:opacity-50 border-0"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= DASHBOARD COURSE CARD SUB-COMPONENT ================= */
// Helper to resolve high-quality topic-specific cover images when scrapers fail
function getTopicFallbackImage(category: string, topic: string, name: string): string {
  const query = `${category} ${topic} ${name}`.toLowerCase();
  
  if (category.toLowerCase() === "health") {
    return "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop";
  }
  if (category.toLowerCase() === "creative") {
    return "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=800&auto=format&fit=crop";
  }

  // Programming sub-categories
  if (query.includes("python")) {
    return "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("react") || query.includes("frontend") || query.includes("web") || query.includes("javascript") || query.includes("html") || query.includes("css")) {
    return "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("system design") || query.includes("architecture") || query.includes("design pattern") || query.includes("oop") || query.includes("object-oriented")) {
    return "https://images.unsplash.com/photo-1600132806370-bf17e65e942f?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("network") || query.includes("security") || query.includes("cloud") || query.includes("internet")) {
    return "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("database") || query.includes("sql") || query.includes("mongo") || query.includes("postgres")) {
    return "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("ai") || query.includes("artificial intelligence") || query.includes("machine learning") || query.includes("data science") || query.includes("intelligence")) {
    return "https://images.unsplash.com/photo-1677442136019-21780efad99a?q=80&w=800&auto=format&fit=crop";
  }
  if (query.includes("mobile") || query.includes("ios") || query.includes("android") || query.includes("ui") || query.includes("ux")) {
    return "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop";
  }
  
  return "https://images.unsplash.com/photo-1587620962725-abab7fe55159?q=80&w=800&auto=format&fit=crop";
}

function DashboardCourseCard({
  course,
  router,
  onViewOutline,
  onDelete
}: {
  course: Course;
  router: any;
  onViewOutline: () => void;
  onDelete: () => void;
}) {
  const layout = course.layout as unknown as CourseLayout;
  
  // Local states
  const [coverImage, setCoverImage] = useState<string | null>(layout?.coverImage || null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    async function loadThumbnail() {
      if (!coverImage) {
        // Dynamic fetch cover photo in the background and cache in DB
        const image = await getAndCacheCourseThumbnail(course.courseId, course.name);
        if (image) {
          setCoverImage(image);
        } else {
          setCoverImage("fallback");
        }
      }
    }
    loadThumbnail();
  }, [course.courseId, course.name, coverImage]);

  // Completion Progress calculation
  const completedChaptersList = Array.isArray(course.completedChapters)
    ? (course.completedChapters as number[])
    : [];
  
  const progressPercent = course.chaptersCount > 0
    ? Math.round((completedChaptersList.length / course.chaptersCount) * 100)
    : 0;

  // Category specific icons / badges
  let CategoryIcon = Laptop;
  let categoryBadgeColor = "bg-blue-50 text-blue-750 border-blue-100";
  if (course.category === "health") {
    CategoryIcon = FolderHeart;
    categoryBadgeColor = "bg-pink-50 text-pink-750 border-pink-100";
  } else if (course.category === "creative") {
    CategoryIcon = Palette;
    categoryBadgeColor = "bg-yellow-50 text-yellow-855 border-yellow-100";
  }

  const resolvedCoverImage = coverImage && coverImage !== "fallback" 
    ? coverImage 
    : getTopicFallbackImage(course.category, course.topic, course.name);

  return (
    <div className="bg-white border border-slate-200/60 rounded-2xl overflow-hidden transition-all duration-300 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:scale-[1.01] flex flex-col justify-between">
      
      {/* Top: Thumbnail Preview */}
      <div 
        onClick={() => router.push(`/create-course/${course.courseId}`)}
        className="w-full aspect-[16/9] relative overflow-hidden bg-slate-50 border-b border-slate-100/60 select-none cursor-pointer"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolvedCoverImage}
          alt={course.name}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
      </div>

      {/* Middle: Details Panel */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        
        <div className="space-y-3.5">
          
          {/* Badge / Category and Options row */}
          <div className="flex items-center justify-between gap-2 select-none">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`flex items-center gap-1 border border-solid text-[9px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full ${categoryBadgeColor}`}>
                <CategoryIcon className="w-3 h-3" />
                {course.category}
              </span>
              <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md ${
                progressPercent === 100 
                  ? "bg-emerald-50 text-emerald-700 border border-solid border-emerald-100" 
                  : progressPercent > 0 
                  ? "bg-purple-50 text-[#7C3AED] border border-solid border-purple-100" 
                  : "bg-slate-50 text-slate-400 border border-solid border-slate-100"
              }`}>
                {progressPercent === 100 ? "Done ✓" : `${progressPercent}%`}
              </span>
            </div>

            {/* Three Dots menu popup */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition-colors border-0 outline-none cursor-pointer flex items-center justify-center"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
              
              {isMenuOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-10 cursor-default" 
                    onClick={() => setIsMenuOpen(false)} 
                  />
                  <div className="absolute right-0 mt-1 w-32 bg-white border border-slate-200 border-solid rounded-xl shadow-lg z-20 py-1 select-none animate-in fade-in slide-in-from-top-1 duration-150">
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onDelete();
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-bold text-red-650 hover:bg-red-50 flex items-center gap-1.5 cursor-pointer border-0 outline-none"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Course
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Title and description */}
          <div className="space-y-1">
            <h3 
              onClick={() => router.push(`/create-course/${course.courseId}`)}
              className="font-extrabold text-sm text-slate-900 tracking-tight leading-snug line-clamp-2 min-h-[40px] hover:text-[#7C3AED] transition-colors cursor-pointer"
            >
              {course.name}
            </h3>
            <p className="text-[11px] text-slate-400 font-medium leading-relaxed line-clamp-2 min-h-[32px]">
              {course.description || "Learn this AI-generated curriculum outline."}
            </p>
          </div>

          {/* Visual Progress Bar */}
          <div className="space-y-1.5 pt-0.5">
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden border border-solid border-slate-50">
              <div
                className={`h-full transition-all duration-500 ${
                  progressPercent === 100 ? "bg-emerald-500" : "bg-[#7C3AED]"
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[9px] text-slate-450 font-medium">
              <span>{completedChaptersList.length} of {course.chaptersCount} chapters done</span>
              <span>Created {new Date(course.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

        </div>

        {/* Info badges and metadata stats */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] font-bold text-slate-500 pt-3 border-t border-slate-50 border-solid select-none">
          <span className="flex items-center gap-1 bg-slate-50 border border-slate-100 border-solid px-2 py-0.5 rounded-md">
            <BookOpen className="w-3.5 h-3.5 text-slate-450" />
            {course.chaptersCount} Ch
          </span>
          <span className="flex items-center gap-1 bg-slate-50 border border-slate-100 border-solid px-2 py-0.5 rounded-md">
            <Clock className="w-3.5 h-3.5 text-slate-450" />
            {course.duration}
          </span>
          <span className="flex items-center gap-1 bg-slate-50 border border-slate-100 border-solid px-2 py-0.5 rounded-md uppercase">
            <GraduationCap className="w-3.5 h-3.5 text-slate-450" />
            {course.difficulty}
          </span>
        </div>

        {/* Footer Actions Panel */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 border-solid select-none">
          {/* Syllabus Outline trigger */}
          <button
            type="button"
            onClick={onViewOutline}
            className="flex-1 border border-slate-200 border-solid hover:border-purple-200 rounded-xl py-2 flex items-center justify-center gap-1 text-[11px] font-extrabold text-slate-600 hover:text-[#7C3AED] hover:bg-purple-50/10 transition-all cursor-pointer bg-white outline-none active:scale-[0.98]"
          >
            Syllabus
          </button>
          
          {/* Resume course trigger */}
          <button
            type="button"
            onClick={() => router.push(`/create-course/${course.courseId}`)}
            className="flex-1 bg-[#7C3AED] hover:bg-[#6D28D9] text-white rounded-xl py-2 flex items-center justify-center gap-1.5 text-[11px] font-extrabold transition-all cursor-pointer shadow-sm active:scale-[0.98] border-0 outline-none"
          >
            {progressPercent === 100 ? "Review" : progressPercent > 0 ? "Resume" : "Start"}
          </button>
        </div>

      </div>

    </div>
  );
}

/* ================= SYLLABUS OUTLINE PREVIEW MODAL ================= */
function SyllabusOutlineModal({
  course,
  onClose
}: {
  course: Course;
  onClose: () => void;
}) {
  const layout = course.layout as unknown as CourseLayout;
  const completedChaptersList = Array.isArray(course.completedChapters)
    ? (course.completedChapters as number[])
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 select-none animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 border-solid rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
        
        {/* Outline Header */}
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100 border-solid">
          <div className="space-y-1">
            <span className="text-[9px] font-extrabold uppercase text-[#7C3AED] bg-purple-50 px-2.5 py-0.5 rounded-full border border-solid border-purple-100">
              Course Syllabus
            </span>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight leading-snug">
              {course.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer border-0 outline-none bg-transparent"
          >
            ✕
          </button>
        </div>

        {/* Scrollable chapters listing */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 my-2">
          {layout?.chapters?.map((ch, idx) => {
            const isChapterDone = completedChaptersList.includes(ch.chapterNumber);
            return (
              <div 
                key={idx}
                className={`border border-solid rounded-2xl p-4 space-y-2 transition-colors ${
                  isChapterDone ? "border-emerald-100 bg-emerald-50/5" : "border-slate-100 bg-slate-50/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase border border-solid ${
                    isChapterDone ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-purple-50 text-[#7C3AED] border-purple-100"
                  }`}>
                    Chapter {ch.chapterNumber || idx + 1}
                  </span>
                  {isChapterDone && <span className="text-[10px] text-emerald-650 font-extrabold">Completed ✓</span>}
                </div>
                <h4 className="font-extrabold text-xs text-slate-900">{ch.chapterName}</h4>
                <p className="text-[11px] text-slate-505 font-medium leading-relaxed text-slate-500">{ch.about}</p>
                <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1 pt-1.5 border-t border-slate-100/50 border-solid">
                  <Clock className="w-3.5 h-3.5" />
                  Duration: {ch.duration || "20 mins"}
                </span>
              </div>
            );
          })}
        </div>

        {/* Close outline button */}
        <div className="pt-3 border-t border-slate-100 border-solid flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer active:scale-[0.98] border-0"
          >
            Close Preview
          </button>
        </div>

      </div>
    </div>
  );
}
