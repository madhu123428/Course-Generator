"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { 
  LayoutGrid, 
  Lightbulb, 
  Sliders, 
  ArrowRight, 
  Check,
  Shield,
  Loader2
} from "lucide-react";
import { generateCourseLayoutAction, getUserCourses } from "@/app/actions/course";

type CategoryType = "programming" | "health" | "creative";

export default function CreateCoursePage() {
  const router = useRouter();
  const { user: clerkUser } = useUser();
  
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState<CategoryType | null>(null);
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  
  // Step 3 configurations
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [duration, setDuration] = useState("2 Hours");
  const [addVideo, setAddVideo] = useState("Yes");
  const [chapters, setChapters] = useState(4);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Connecting to Gemini AI...");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [courseCount, setCourseCount] = useState<number | null>(null);
  const [checkingLimit, setCheckingLimit] = useState(true);

  useEffect(() => {
    async function checkLimit() {
      if (!clerkUser?.id) return;
      try {
        setCheckingLimit(true);
        const courses = await getUserCourses(clerkUser.id);
        setCourseCount(courses.length);
      } catch (err) {
        console.error("Failed to check course generation limits:", err);
      } finally {
        setCheckingLimit(false);
      }
    }
    checkLimit();
  }, [clerkUser?.id]);

  const isPremium = clerkUser?.unsafeMetadata?.isPremium === true;
  const limitReached = courseCount !== null && courseCount >= 5 && !isPremium;

  if (checkingLimit) {
    return (
      <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col items-center justify-center p-8 font-sans select-none">
        <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
      </div>
    );
  }

  if (limitReached) {
    return (
      <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col items-center justify-center p-8 font-sans select-none">
        <div className="bg-white border border-solid border-purple-100 rounded-3xl p-8 max-w-md w-full text-center space-y-6 shadow-xl animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mx-auto">
            <Shield className="w-8 h-8 text-[#7C3AED]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Generation Limit Reached</h2>
            <p className="text-xs text-slate-505 font-medium text-slate-500 leading-relaxed">
              You have generated <strong className="text-slate-800">{courseCount} / 5</strong> free courses. Unlock unlimited AI course generation by upgrading to the Pro Wizard plan!
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => router.push("/dashboard/upgrade")}
              className="w-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white rounded-xl py-3 text-xs font-extrabold transition-all cursor-pointer border-0 outline-none flex items-center justify-center gap-1.5 active:scale-[0.98] shadow-sm shadow-purple-100"
            >
              Upgrade to Pro Wizard
            </button>
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="w-full border border-slate-200 border-solid hover:border-slate-350 bg-white text-slate-700 rounded-xl py-3 text-xs font-extrabold transition-all cursor-pointer outline-none"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      router.push("/dashboard");
    }
  };

  const handleGenerate = async () => {
    if (!clerkUser) return;
    
    setIsGenerating(true);
    setErrorMessage(null);
    setLoadingMessage("Connecting to Gemini AI...");

    const messages = [
      "Consulting Gemini AI Wizard...",
      "Analyzing course topic specifications...",
      "Designing curriculum architecture...",
      "Fleshing out chapter learning objectives...",
      "Connecting to Neon database...",
      "Writing course layout details...",
      "Finalizing layout structure..."
    ];

    let msgIdx = 0;
    const interval = setInterval(() => {
      msgIdx = (msgIdx + 1) % messages.length;
      setLoadingMessage(messages[msgIdx]);
    }, 1500);

    try {
      const result = await generateCourseLayoutAction({
        category: category || "programming",
        topic,
        description,
        difficulty,
        duration,
        addVideo,
        chapters,
      }, clerkUser.id);

      clearInterval(interval);
      setIsGenerating(false);
      
      // Dispatch layout widget update
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("course-updated"));
      }

      // Navigate to the dynamic course layout preview page
      router.push(`/create-course/${result.courseId}`);
    } catch (err) {
      clearInterval(interval);
      setIsGenerating(false);
      const errMsg = err instanceof Error ? err.message : "Failed to generate course layout.";
      setErrorMessage(errMsg);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col justify-between p-8 font-sans select-none">
      
      {/* ================= HEADER BRANDING ================= */}
      <header className="max-w-4xl mx-auto w-full flex items-center justify-between py-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative w-8 h-8 flex items-center justify-center">
            <svg className="w-7 h-7 text-purple-600" viewBox="0 0 100 100" fill="currentColor">
              <path d="M20,50 C20,30 35,15 50,15 C65,15 80,30 80,50 C80,70 65,85 50,85 C35,85 20,70 20,50 Z" opacity="0.15" />
              <path d="M35,50 C35,38 45,28 55,28 C65,28 75,38 75,50 C75,62 65,72 55,72 C45,72 35,62 35,50 Z" opacity="0.6" />
              <path d="M15,60 C25,40 40,25 60,25 C75,25 85,38 85,55 C85,68 75,78 60,78 C40,78 25,68 15,60 Z" fillRule="evenodd" />
            </svg>
          </div>
          <span className="font-bold text-lg tracking-tight text-slate-800">
            Course IQ
          </span>
        </div>
      </header>

      {/* ================= MAIN CONTAINER ================= */}
      <main className="max-w-4xl mx-auto w-full bg-white border border-slate-100 rounded-3xl p-8 md:p-12 shadow-sm my-6 flex-1 flex flex-col justify-between min-h-[500px]">
        
        {/* Wizard Title & Stepper Indicator */}
        <div className="space-y-8 w-full shrink-0">
          <h1 className="text-3xl md:text-4xl font-black text-center text-[#7C3AED] tracking-tight">
            Create Course
          </h1>

          {/* Progress Indicator Stepper */}
          <div className="relative max-w-xl mx-auto flex items-center justify-between">
            {/* Stepper progress connector lines */}
            <div className="absolute left-6 right-6 top-5 h-[3px] bg-slate-200 -z-10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#7C3AED] transition-all duration-300"
                style={{ width: step === 1 ? "0%" : step === 2 ? "50%" : "100%" }}
              />
            </div>

            {/* Step 1: Category */}
            <div className="flex flex-col items-center gap-2">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                  step >= 1 ? "bg-[#7C3AED] text-white" : "bg-slate-200 text-slate-400"
                }`}
              >
                {step > 1 ? <Check className="w-5 h-5" /> : <LayoutGrid className="w-4 h-4" />}
              </div>
              <span className={`text-[10px] uppercase font-bold tracking-widest ${step >= 1 ? "text-slate-850" : "text-slate-400"}`}>
                Category
              </span>
            </div>

            {/* Step 2: Topic & Desc */}
            <div className="flex flex-col items-center gap-2">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                  step >= 2 ? "bg-[#7C3AED] text-white" : "bg-slate-200 text-slate-400"
                }`}
              >
                {step > 2 ? <Check className="w-5 h-5" /> : <Lightbulb className="w-4 h-4" />}
              </div>
              <span className={`text-[10px] uppercase font-bold tracking-widest ${step >= 2 ? "text-slate-850" : "text-slate-400"}`}>
                Topic & Desc
              </span>
            </div>

            {/* Step 3: Options */}
            <div className="flex flex-col items-center gap-2">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                  step >= 3 ? "bg-[#7C3AED] text-white" : "bg-slate-200 text-slate-400"
                }`}
              >
                <Sliders className="w-4 h-4" />
              </div>
              <span className={`text-[10px] uppercase font-bold tracking-widest ${step >= 3 ? "text-slate-850" : "text-slate-400"}`}>
                Options
              </span>
            </div>
          </div>
        </div>

        {/* Error Alert Display */}
        {errorMessage && (
          <div className="mx-auto w-full mt-6 bg-red-50 border border-red-200 text-red-750 text-sm font-semibold rounded-2xl p-4 flex items-start gap-3 animate-in fade-in duration-200">
            <span className="text-base select-none mt-0.5">⚠️</span>
            <div className="flex-1 space-y-1">
              <p className="font-bold text-slate-800">Generation Error</p>
              <p className="font-medium text-xs text-red-650 leading-relaxed">{errorMessage}</p>
            </div>
            <button 
              onClick={() => setErrorMessage(null)} 
              className="text-red-400 hover:text-red-700 font-bold text-xs select-none cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ================= STEP CONTENT viewport ================= */}
        <div className="flex-1 flex flex-col justify-center py-10 w-full">
          
          {/* STEP 1: Course Category Selection */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <h2 className="text-lg font-bold text-slate-800 tracking-tight text-center sm:text-left">
                Select the Course Category
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                
                {/* Programming Category */}
                <button
                  type="button"
                  onClick={() => setCategory("programming")}
                  className={`p-6 rounded-2xl border text-center flex flex-col items-center gap-4 transition-all duration-300 hover:scale-[1.01] hover:border-[#7C3AED] outline-none ${
                    category === "programming"
                      ? "border-[#7C3AED] bg-purple-50/20 shadow-[0_0_15px_rgba(124,58,237,0.08)]"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="relative">
                    <svg className="w-16 h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="10" y="20" width="80" height="60" rx="10" fill="#E2E8F0" />
                      <path d="M10 35H90" stroke="#CBD5E1" strokeWidth="2" />
                      <circle cx="20" cy="27" r="3" fill="#EF4444" />
                      <circle cx="30" cy="27" r="3" fill="#F59E0B" />
                      <circle cx="40" cy="27" r="3" fill="#10B981" />
                      <path d="M35 48L25 55L35 62" stroke="#10B981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M65 48L75 55L65 62" stroke="#10B981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M53 45L47 65" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
                    </svg>
                  </div>
                  <span className="font-extrabold text-slate-800 text-sm">Programming</span>
                </button>

                {/* Health Category */}
                <button
                  type="button"
                  onClick={() => setCategory("health")}
                  className={`p-6 rounded-2xl border text-center flex flex-col items-center gap-4 transition-all duration-300 hover:scale-[1.01] hover:border-[#7C3AED] outline-none ${
                    category === "health"
                      ? "border-[#7C3AED] bg-purple-50/20 shadow-[0_0_15px_rgba(124,58,237,0.08)]"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="relative">
                    <svg className="w-16 h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="50" cy="25" r="8" fill="#F472B6" />
                      <path d="M50 33C40 33 35 45 35 55C35 60 40 65 50 65C60 65 65 60 65 55C65 45 60 33 50 33Z" fill="#EC4899" />
                      <path d="M30 75C35 70 45 65 50 65C55 65 65 70 70 75C75 80 65 85 50 85C35 85 25 80 30 75Z" fill="#DB2777" />
                      <circle cx="50" cy="50" r="4" fill="#6EE7B7" />
                      <circle cx="50" cy="65" r="4" fill="#6EE7B7" />
                    </svg>
                  </div>
                  <span className="font-extrabold text-slate-800 text-sm">Health</span>
                </button>

                {/* Creative Category */}
                <button
                  type="button"
                  onClick={() => setCategory("creative")}
                  className={`p-6 rounded-2xl border text-center flex flex-col items-center gap-4 transition-all duration-300 hover:scale-[1.01] hover:border-[#7C3AED] outline-none ${
                    category === "creative"
                      ? "border-[#7C3AED] bg-purple-50/20 shadow-[0_0_15px_rgba(124,58,237,0.08)]"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="relative">
                    <svg className="w-16 h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M30 40H40V30C40 24.5 44.5 20 50 20C55.5 20 60 24.5 60 30V40H70C75.5 40 80 44.5 80 50C80 55.5 75.5 60 70 60H60V70C60 75.5 55.5 80 50 80C44.5 80 40 75.5 40 70V60H30C24.5 60 20 55.5 20 50C20 44.5 24.5 40 30 40Z" fill="#3B82F6" />
                      <path d="M70 30L60 40" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
                      <path d="M60 30L70 40" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
                      <circle cx="50" cy="50" r="12" fill="#10B981" />
                      <path d="M45 50L48 53L55 46" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <span className="font-extrabold text-slate-800 text-sm">Creative</span>
                </button>

              </div>
            </div>
          )}

          {/* STEP 2: Topic & Description Input */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Input 1: Topic */}
              <div className="space-y-2">
                <label htmlFor="topic" className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                  <span>💡</span> Write the topic for which you want to generate a course (e.g., Python Course, Yoga, etc.):
                </label>
                <input 
                  type="text"
                  id="topic"
                  placeholder="Topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#7C3AED] focus:border-[#7C3AED] placeholder-slate-400 font-medium"
                />
              </div>

              {/* Input 2: Description */}
              <div className="space-y-2">
                <label htmlFor="desc" className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                  <span>📝</span> Tell us more about your course, what you want to include in the course (Optional)
                </label>
                <textarea 
                  id="desc"
                  rows={4}
                  placeholder="About your course"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#7C3AED] focus:border-[#7C3AED] placeholder-slate-400 font-medium resize-none"
                />
              </div>
            </div>
          )}

          {/* STEP 3: Options Panel */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* 1. Difficulty Level */}
                <div className="space-y-2">
                  <label htmlFor="difficulty" className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                    <span>🎓</span> Difficulty Level
                  </label>
                  <div className="relative">
                    <select
                      id="difficulty"
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#7C3AED] focus:border-[#7C3AED] appearance-none cursor-pointer font-medium"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* 2. Course Duration */}
                <div className="space-y-2">
                  <label htmlFor="duration" className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                    <span>🕒</span> Course Duration
                  </label>
                  <div className="relative">
                    <select
                      id="duration"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#7C3AED] focus:border-[#7C3AED] appearance-none cursor-pointer font-medium"
                    >
                      <option value="1 Hour">1 Hour</option>
                      <option value="2 Hours">2 Hours</option>
                      <option value="3 Hours">3 Hours</option>
                      <option value="4 Hours">4 Hours</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* 3. Add Video */}
                <div className="space-y-2">
                  <label htmlFor="addVideo" className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                    <span>🎥</span> Add Video
                  </label>
                  <div className="relative">
                    <select
                      id="addVideo"
                      value={addVideo}
                      onChange={(e) => setAddVideo(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#7C3AED] focus:border-[#7C3AED] appearance-none cursor-pointer font-medium"
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* 4. No of Chapters */}
                <div className="space-y-2">
                  <label htmlFor="chapters" className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                    <span>📖</span> No of Chapters
                  </label>
                  <input 
                    type="number"
                    id="chapters"
                    min={1}
                    max={15}
                    value={chapters}
                    onChange={(e) => setChapters(parseInt(e.target.value) || 4)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#7C3AED] focus:border-[#7C3AED] font-medium"
                  />
                </div>

              </div>
            </div>
          )}

        </div>

        {/* ================= CONTROLLER FOOTER BUTTONS ================= */}
        <div className="flex items-center justify-between w-full border-t border-slate-100 pt-6 shrink-0">
          <button
            type="button"
            onClick={handlePrevious}
            className="border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 text-xs font-bold px-6 py-3.5 rounded-xl shadow-sm transition-all cursor-pointer font-sans"
          >
            Previous
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={step === 1 ? !category : !topic.trim()}
              className={`text-white text-xs font-bold px-6 py-3.5 rounded-xl shadow-sm transition-all flex items-center gap-1 cursor-pointer font-sans ${
                (step === 1 ? category : topic.trim())
                  ? "bg-[#7C3AED] hover:bg-[#6D28D9] active:scale-[0.98]"
                  : "bg-slate-200 text-slate-400 border border-slate-350 cursor-not-allowed"
              }`}
            >
              Next
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold px-6 py-3.5 rounded-xl shadow-sm active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer font-sans disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white" />
                  Generating...
                </>
              ) : (
                "Generate Course Layout"
              )}
            </button>
          )}
        </div>

      </main>

      {/* ================= FOOTER COPYRIGHT ================= */}
      <footer className="max-w-4xl mx-auto w-full text-center py-2 shrink-0">
        <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">
          Course IQ AI Wizard Core v1.1
        </p>
      </footer>

      {/* Fullscreen Loading Overlay */}
      {isGenerating && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center z-50 animate-in fade-in duration-300 select-none">
          <div className="flex flex-col items-center gap-6">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg className="w-16 h-16 text-[#7C3AED] animate-spin" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
                <circle cx="50" cy="50" r="40" strokeOpacity="0.1" />
                <path d="M50 10 a 40 40 0 0 1 40 40" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center animate-pulse">
                <svg className="w-10 h-10 text-[#7C3AED]" viewBox="0 0 100 100" fill="currentColor">
                  <path d="M20,50 C20,30 35,15 50,15 C65,15 80,30 80,50 C80,70 65,85 50,85 C35,85 20,70 20,50 Z" opacity="0.15" />
                  <path d="M35,50 C35,38 45,28 55,28 C65,28 75,38 75,50 C75,62 65,72 55,72 C45,72 35,62 35,50 Z" />
                </svg>
              </div>
            </div>
            
            <div className="text-center space-y-2">
              <h3 className="font-extrabold text-xl text-slate-800 tracking-tight">Generating Course Layout</h3>
              <p className="text-sm text-[#7C3AED] font-bold font-mono tracking-wide animate-pulse">{loadingMessage}</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
