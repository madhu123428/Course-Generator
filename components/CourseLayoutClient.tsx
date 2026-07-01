"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart2,
  Clock,
  BookOpen,
  PlayCircle,
  PenLine,
  CheckCircle2,
  ChevronLeft,
  Sparkles,
  X,
  ArrowRight,
  BookOpenCheck,
  Check,
  Trophy,
  HelpCircle,
  Video,
  Play,
  RotateCcw
} from "lucide-react";
import {
  generateChapterContentAction,
  markChapterCompleteAction,
  updateCourseDetailsAction,
  updateChapterDetailsAction
} from "@/app/actions/course";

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
  addVideo?: string;
  chapters: Chapter[];
}

interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
}

interface ChapterDetail {
  content: string;
  quiz: QuizQuestion[];
  videoId?: string | null;
}

interface Course {
  id: number;
  courseId: string;
  name: string;
  category: string;
  topic: string;
  description: string | null;
  difficulty: string;
  duration: string;
  addVideo: string;
  chaptersCount: number;
  layout: any;
  createdBy: string;
  createdAt: Date;
  chaptersContent: any;
  completedChapters: any;
}

interface Props {
  course: Course;
}

// Category → accent color map
const categoryColors: Record<string, { badge: string; dot: string; text: string; bg: string; button: string }> = {
  programming: {
    badge: "bg-purple-100 text-purple-700 border border-purple-200",
    dot: "bg-purple-600",
    text: "text-purple-600",
    bg: "bg-purple-50/20",
    button: "bg-[#7C3AED] hover:bg-[#6D28D9]",
  },
  health: {
    badge: "bg-pink-100 text-pink-700 border border-pink-200",
    dot: "bg-pink-500",
    text: "text-pink-500",
    bg: "bg-pink-50/20",
    button: "bg-pink-600 hover:bg-pink-700",
  },
  creative: {
    badge: "bg-blue-100 text-blue-700 border border-blue-200",
    dot: "bg-blue-500",
    text: "text-blue-500",
    bg: "bg-blue-50/20",
    button: "bg-blue-600 hover:bg-blue-700",
  },
};

// Stable Unsplash images matching category
const categoryImages: Record<string, string> = {
  programming: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?q=80&w=800&auto=format&fit=crop",
  health: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop",
  creative: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=800&auto=format&fit=crop",
  default: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop"
};

export default function CourseLayoutClient({ course: initialCourse }: Props) {
  const router = useRouter();

  // Primary Course States
  const [course, setCourse] = useState<Course>(initialCourse);
  const [completedChapters, setCompletedChapters] = useState<number[]>(
    Array.isArray(initialCourse.completedChapters) ? (initialCourse.completedChapters as number[]) : []
  );

  // Edit Modals State
  const [isEditingCourse, setIsEditingCourse] = useState(false);
  const [editCourseName, setEditCourseName] = useState(course.name);
  const [editCourseDesc, setEditCourseDesc] = useState(course.description || "");

  const [isEditingChapter, setIsEditingChapter] = useState(false);
  const [editingChNum, setEditingChNum] = useState<number | null>(null);
  const [editChName, setEditChName] = useState("");
  const [editChAbout, setEditChAbout] = useState("");

  const [isSaving, setIsSaving] = useState(false);

  // Learning Console State
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [activeChIndex, setActiveChIndex] = useState(0);
  const [activeChDetail, setActiveChDetail] = useState<ChapterDetail | null>(null);
  const [isGeneratingContent, setIsGeneratingContent] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Accessing Course Grimoire...");

  // Quiz State
  const [isQuizMode, setIsQuizMode] = useState(false);
  const [currentQuizQIdx, setCurrentQuizQIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showQuizFeedback, setShowQuizFeedback] = useState(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [courseCompleteOverlay, setCourseCompleteOverlay] = useState(false);

  const layout = course.layout as unknown as CourseLayout;
  const chapters: Chapter[] = Array.isArray(layout?.chapters) ? layout.chapters : [];
  const categoryKey = (course.category || "programming").toLowerCase();
  const accent = categoryColors[categoryKey] ?? categoryColors["programming"];
  const coverImage = categoryImages[categoryKey] ?? categoryImages["default"];

  // Total course completion percentage
  const progressPercent = chapters.length > 0 
    ? Math.round((completedChapters.length / chapters.length) * 100) 
    : 0;

  // Handles updating the course title / desc
  const handleSaveCourseDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCourseName.trim()) return;
    setIsSaving(true);
    try {
      const result = await updateCourseDetailsAction(course.courseId, editCourseName, editCourseDesc);
      setCourse(prev => ({
        ...prev,
        name: result.name,
        description: result.description,
        layout: result.layout
      }));
      setIsEditingCourse(false);
    } catch (err) {
      console.error(err);
      alert("Failed to update course details");
    } finally {
      setIsSaving(false);
    }
  };

  // Handles editing details of a single chapter
  const handleEditChapterClick = (ch: Chapter) => {
    setEditingChNum(ch.chapterNumber);
    setEditChName(ch.chapterName);
    setEditChAbout(ch.about);
    setIsEditingChapter(true);
  };

  const handleSaveChapterDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingChNum === null || !editChName.trim()) return;
    setIsSaving(true);
    try {
      const updatedLayout = await updateChapterDetailsAction(
        course.courseId,
        editingChNum,
        editChName,
        editChAbout
      );
      setCourse(prev => ({
        ...prev,
        layout: updatedLayout
      }));
      setIsEditingChapter(false);
    } catch (err) {
      console.error(err);
      alert("Failed to update chapter details");
    } finally {
      setIsSaving(false);
    }
  };

  // Load Chapter learning material + quiz
  const loadChapterContent = async (index: number) => {
    const targetChapter = chapters[index];
    if (!targetChapter) return;

    setActiveChIndex(index);
    setIsQuizMode(false);
    setSelectedAnswer(null);
    setShowQuizFeedback(false);
    setCurrentQuizQIdx(0);
    setQuizScore(0);

    // 1. Check local client-side cache
    const cachedChapters = (course.chaptersContent as Record<string, any>) || {};
    const localCached = cachedChapters[String(targetChapter.chapterNumber)];

    if (localCached) {
      // If we have localCache and video is requested, check if videoId is missing.
      // If videoId is missing, let it flow to server action so cache migration runs, otherwise load instantly.
      if (course.addVideo !== "Yes" || localCached.videoId) {
        setActiveChDetail(localCached);
        return;
      }
    }

    setIsGeneratingContent(true);

    const messages = [
      "Consulting Gemini AI Wizard...",
      "Analyzing learning scope and curriculum...",
      "Drafting premium tutorial details...",
      "Injecting code snippet parameters...",
      "Fleshing out quiz questions...",
      "Styling custom layout output..."
    ];

    let msgIdx = 0;
    setLoadingMessage(messages[msgIdx]);
    const interval = setInterval(() => {
      msgIdx = (msgIdx + 1) % messages.length;
      setLoadingMessage(messages[msgIdx]);
    }, 1500);

    try {
      const data = await generateChapterContentAction(
        course.courseId,
        targetChapter.chapterNumber,
        course.topic,
        targetChapter.chapterName,
        targetChapter.about
      );

      // Save to client-side state cache
      setCourse(prev => {
        const updatedChaptersContent = {
          ...(prev.chaptersContent as Record<string, any> || {}),
          [String(targetChapter.chapterNumber)]: data
        };
        return {
          ...prev,
          chaptersContent: updatedChaptersContent
        };
      });

      setActiveChDetail(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load chapter content. Please make sure GEMINI_API_KEY is active and valid.");
    } finally {
      clearInterval(interval);
      setIsGeneratingContent(false);
    }
  };

  // Triggered when clicking "Start Course" or a specific chapter
  const handleStartChapter = async (index: number) => {
    setIsConsoleOpen(true);
    await loadChapterContent(index);
  };

  const handleStartCourse = async () => {
    let startIdx = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (!completedChapters.includes(chapters[i].chapterNumber)) {
        startIdx = i;
        break;
      }
    }
    setIsConsoleOpen(true);
    await loadChapterContent(startIdx);
  };

  // Quiz submission & navigation
  const handleSelectAnswer = (option: string) => {
    if (showQuizFeedback) return;
    setSelectedAnswer(option);
  };

  const handleSubmitAnswer = () => {
    if (!activeChDetail || selectedAnswer === null) return;
    const currentQuestion = activeChDetail.quiz[currentQuizQIdx];
    const correct = selectedAnswer === currentQuestion.answer;
    
    setIsAnswerCorrect(correct);
    setShowQuizFeedback(true);
    if (correct) {
      setQuizScore(prev => prev + 1);
    }
  };

  const handleNextQuizStep = async () => {
    if (!activeChDetail) return;
    
    setSelectedAnswer(null);
    setShowQuizFeedback(false);
    setIsAnswerCorrect(null);

    if (currentQuizQIdx < activeChDetail.quiz.length - 1) {
      setCurrentQuizQIdx(prev => prev + 1);
    } else {
      const currentChapterNumber = chapters[activeChIndex].chapterNumber;
      
      try {
        const updatedCompleted = await markChapterCompleteAction(course.courseId, currentChapterNumber);
        setCompletedChapters(updatedCompleted);
        
        if (activeChIndex < chapters.length - 1) {
          await loadChapterContent(activeChIndex + 1);
        } else {
          setCourseCompleteOverlay(true);
        }
      } catch (err) {
        console.error(err);
        alert("Failed to update completed chapters state.");
      }
    }
  };

  const handleRetryQuestion = () => {
    setSelectedAnswer(null);
    setShowQuizFeedback(false);
    setIsAnswerCorrect(null);
  };

  // Render markdown parser
  function renderMarkdown(markdown: string) {
    if (!markdown) return null;
    const lines = markdown.split("\n");
    let inCodeBlock = false;
    let codeBlockLanguage = "";
    let codeBlockLines: string[] = [];

    const elements: React.ReactNode[] = [];

    lines.forEach((line, idx) => {
      if (line.trim().startsWith("```")) {
        if (inCodeBlock) {
          elements.push(
            <div key={`code-${idx}`} className="my-4 bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto font-mono text-xs border border-slate-800 shadow-md relative group">
              <div className="absolute right-3 top-3 text-[10px] uppercase font-bold text-slate-500 select-none">
                {codeBlockLanguage || "code"}
              </div>
              <pre><code>{codeBlockLines.join("\n")}</code></pre>
            </div>
          );
          inCodeBlock = false;
          codeBlockLines = [];
        } else {
          inCodeBlock = true;
          codeBlockLanguage = line.trim().substring(3).trim();
        }
        return;
      }

      if (inCodeBlock) {
        codeBlockLines.push(line);
        return;
      }

      const trimmed = line.trim();
      if (!trimmed) {
        elements.push(<div key={`space-${idx}`} className="h-2" />);
        return;
      }

      if (trimmed.startsWith("# ")) {
        elements.push(<h1 key={`h1-${idx}`} className="text-2xl font-black text-slate-900 mt-6 mb-3 tracking-tight">{parseInlineStyles(trimmed.substring(2))}</h1>);
      } else if (trimmed.startsWith("## ")) {
        elements.push(<h2 key={`h2-${idx}`} className="text-xl font-extrabold text-slate-950 mt-5 mb-2.5 tracking-tight border-b border-slate-100 pb-1">{parseInlineStyles(trimmed.substring(3))}</h2>);
      } else if (trimmed.startsWith("### ")) {
        elements.push(<h3 key={`h3-${idx}`} className="text-lg font-bold text-slate-850 mt-4 mb-2 tracking-tight">{parseInlineStyles(trimmed.substring(4))}</h3>);
      } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        elements.push(
          <li key={`li-${idx}`} className="ml-5 list-disc text-sm text-slate-600 leading-relaxed py-0.5">
            {parseInlineStyles(trimmed.substring(2))}
          </li>
        );
      } else if (/^\d+\.\s/.test(trimmed)) {
        const content = trimmed.replace(/^\d+\.\s/, "");
        elements.push(
          <li key={`ol-${idx}`} className="ml-5 list-decimal text-sm text-slate-600 leading-relaxed py-0.5">
            {parseInlineStyles(content)}
          </li>
        );
      } else if (trimmed.startsWith("> ")) {
        elements.push(
          <blockquote key={`quote-${idx}`} className="border-l-4 border-[#7C3AED] bg-purple-50/30 px-4 py-2 my-3 rounded-r-lg text-sm text-slate-600 italic leading-relaxed">
            {parseInlineStyles(trimmed.substring(2))}
          </blockquote>
        );
      } else {
        elements.push(
          <p key={`p-${idx}`} className="text-sm text-slate-600 leading-relaxed my-2">
            {parseInlineStyles(trimmed)}
          </p>
        );
      }
    });

    return <div className="space-y-1">{elements}</div>;
  }

  function parseInlineStyles(text: string): React.ReactNode[] {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="font-extrabold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return <code key={i} className="px-1.5 py-0.5 bg-slate-100 text-[#7C3AED] rounded font-mono text-xs font-semibold border border-slate-200">{part.slice(1, -1)}</code>;
      }
      return part;
    });
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans pb-16">
      
      {/* ─── Top Navigation ─── */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <LinkButton
            onClick={() => router.push("/dashboard")}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm font-semibold transition-colors cursor-pointer bg-transparent border-0 outline-none"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Dashboard
          </LinkButton>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#7C3AED]" />
            <span className="font-extrabold text-sm text-[#7C3AED] tracking-tight">Course Layout</span>
          </div>
        </div>
      </header>

      {/* ─── Heading Title ─── */}
      <div className="max-w-5xl mx-auto px-6 pt-10 text-center">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Course Layout</h2>
      </div>

      <main className="max-w-5xl mx-auto px-4 md:px-6 py-6 space-y-6">

        {/* ─── Hero Card ─── */}
        <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
          <div className="flex flex-col md:flex-row gap-0">
            {/* Left: Course Info */}
            <div className="flex-1 p-8 flex flex-col gap-6 justify-between">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-start gap-3">
                    <h1 className="text-2xl md:text-3xl font-extrabold text-slate-950 leading-tight tracking-tight flex-1">
                      {course.name}
                    </h1>
                    <button
                      onClick={() => setIsEditingCourse(true)}
                      title="Edit course name"
                      className="mt-1 text-slate-400 hover:text-[#7C3AED] transition-colors flex-shrink-0 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg border-0 bg-transparent outline-none"
                    >
                      <PenLine className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-500 leading-relaxed font-medium">
                  {course.description || "No description provided."}
                </p>

                <span className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-full ${accent.badge}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                  {course.category.charAt(0).toUpperCase() + course.category.slice(1)}
                </span>
              </div>

              <button
                onClick={handleStartCourse}
                className={`mt-4 inline-flex items-center justify-center text-white font-extrabold text-sm px-8 py-3.5 rounded-xl transition-all active:scale-[0.98] w-full md:w-auto cursor-pointer shadow-md shadow-purple-200/50 border-0 outline-none ${accent.button}`}
              >
                Start
              </button>
            </div>

            {/* Right: Illustration */}
            <div className="w-full md:w-80 lg:w-96 md:flex-shrink-0 overflow-hidden bg-slate-50 rounded-b-3xl md:rounded-none md:rounded-r-3xl min-h-[220px] flex items-center justify-center relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverImage}
                alt={course.name}
                className="w-full h-full object-cover max-h-[260px] md:max-h-full"
              />
            </div>
          </div>
        </div>

        {/* ─── Stats Row ─── */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-100">
            {/* Skill Level */}
            <div className="flex flex-col gap-1 px-6 py-5">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
                <BarChart2 className="w-4 h-4 text-purple-500" />
                Skill Level
              </div>
              <p className="font-extrabold text-slate-900 text-sm md:text-base">{course.difficulty}</p>
            </div>
            {/* Duration */}
            <div className="flex flex-col gap-1 px-6 py-5">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
                <Clock className="w-4 h-4 text-blue-500" />
                Duration
              </div>
              <p className="font-extrabold text-slate-900 text-sm md:text-base">{course.duration}</p>
            </div>
            {/* No of Chapters */}
            <div className="flex flex-col gap-1 px-6 py-5">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
                <BookOpen className="w-4 h-4 text-pink-500" />
                No Of Chapters
              </div>
              <p className="font-extrabold text-slate-900 text-sm md:text-base">{chapters.length}</p>
            </div>
            {/* Video Included */}
            <div className="flex flex-col gap-1 px-6 py-5">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
                <PlayCircle className="w-4 h-4 text-emerald-500" />
                Video Included?
              </div>
              <p className="font-extrabold text-slate-900 text-sm md:text-base">{course.addVideo}</p>
            </div>
          </div>
        </div>

        {/* ─── Chapters List ─── */}
        <div className="space-y-4">
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Chapters</h2>

          <div className="space-y-3.5">
            {chapters.map((ch, idx) => {
              const isCompleted = completedChapters.includes(ch.chapterNumber);
              return (
                <div
                  key={idx}
                  onClick={() => handleStartChapter(idx)}
                  className="bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-200 cursor-pointer group"
                >
                  <div className="flex items-start gap-4 p-5 md:p-6">
                    {/* Chapter number bubble */}
                    <div className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-sm transition-colors duration-200 ${
                      isCompleted ? "bg-emerald-500 text-white" : "bg-[#7C3AED] text-white"
                    }`}>
                      {ch.chapterNumber}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-slate-900 text-sm md:text-base leading-snug flex-1 group-hover:text-[#7C3AED] transition-colors">
                          {ch.chapterName}
                        </h3>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditChapterClick(ch);
                          }}
                          title="Edit chapter"
                          className="text-slate-350 hover:text-[#7C3AED] transition-colors flex-shrink-0 p-1 hover:bg-slate-50 rounded-lg cursor-pointer border-0 bg-transparent outline-none"
                        >
                          <PenLine className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-450 leading-relaxed font-medium">{ch.about}</p>
                      {ch.duration && (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#7C3AED] pt-1">
                          <Clock className="w-3.5 h-3.5" />
                          {ch.duration}
                        </div>
                      )}
                    </div>

                    {/* Completion tick */}
                    <div className="flex-shrink-0 mt-0.5">
                      <CheckCircle2
                        className={`w-5 h-5 transition-colors duration-200 ${
                          isCompleted ? "text-emerald-500 fill-emerald-50" : "text-slate-200"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </main>

      {/* ================= EDIT COURSE DETAILS MODAL ================= */}
      {isEditingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xl max-w-lg w-full overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
            <header className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900">Edit Course Details</h3>
              <button
                onClick={() => setIsEditingCourse(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 hover:bg-slate-50 rounded-full cursor-pointer border-0 bg-transparent outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </header>
            
            <form onSubmit={handleSaveCourseDetails} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Course Name</label>
                <input
                  type="text"
                  value={editCourseName}
                  onChange={(e) => setEditCourseName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#7C3AED] focus:border-[#7C3AED] font-semibold"
                  placeholder="e.g. Python Programming"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Course Description</label>
                <textarea
                  value={editCourseDesc}
                  onChange={(e) => setEditCourseDesc(e.target.value)}
                  rows={4}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#7C3AED] focus:border-[#7C3AED] font-medium resize-none"
                  placeholder="Summarize course goals..."
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditingCourse(false)}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-500 font-bold text-xs px-5 py-3 rounded-xl cursor-pointer bg-transparent outline-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-xs px-5 py-3 rounded-xl disabled:opacity-50 cursor-pointer border-0 outline-none"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT CHAPTER DETAILS MODAL ================= */}
      {isEditingChapter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xl max-w-lg w-full overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
            <header className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900">Edit Chapter Details</h3>
              <button
                onClick={() => setIsEditingChapter(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 hover:bg-slate-50 rounded-full cursor-pointer border-0 bg-transparent outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </header>
            
            <form onSubmit={handleSaveChapterDetails} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Chapter Name</label>
                <input
                  type="text"
                  value={editChName}
                  onChange={(e) => setEditChName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#7C3AED] focus:border-[#7C3AED] font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Chapter Summary</label>
                <textarea
                  value={editChAbout}
                  onChange={(e) => setEditChAbout(e.target.value)}
                  rows={4}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#7C3AED] focus:border-[#7C3AED] font-medium resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditingChapter(false)}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-500 font-bold text-xs px-5 py-3 rounded-xl cursor-pointer bg-transparent outline-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-xs px-5 py-3 rounded-xl disabled:opacity-50 cursor-pointer border-0 outline-none"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= INTERACTIVE LEARNING CONSOLE OVERLAY ================= */}
      {isConsoleOpen && (
        <div className="fixed inset-0 z-50 bg-[#F8FAFC] flex flex-col animate-in fade-in duration-300 select-none">
          
          {/* Header Console Bar */}
          <header className="bg-white border-b border-slate-100 shadow-sm shrink-0 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsConsoleOpen(false)}
                className="flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-all cursor-pointer border-0 bg-transparent outline-none"
              >
                <X className="w-5 h-5" />
              </button>
              <div>
                <h4 className="font-extrabold text-sm text-slate-900 tracking-tight line-clamp-1">{course.name}</h4>
                <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">Console Mode</p>
              </div>
            </div>

            {/* Overall Progress Tracker */}
            <div className="hidden sm:flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-bold text-slate-700">{progressPercent}% Completed</p>
                <p className="text-[10px] text-slate-400 font-semibold">{completedChapters.length} of {chapters.length} chapters</p>
              </div>
              <div className="w-24 h-2.5 bg-slate-150 rounded-full overflow-hidden border border-slate-100">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </header>

          {/* Console Content split-pane */}
          <div className="flex-1 flex overflow-hidden min-h-0">
            
            {/* Sidebar (Chapter navigation list) */}
            <aside className="hidden md:flex w-72 bg-white border-r border-slate-100 flex-col justify-between shrink-0">
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <div className="flex items-center gap-1.5 px-2 pb-2 text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">
                  <BookOpenCheck className="w-4 h-4 text-[#7C3AED]" />
                  Syllabus
                </div>

                <div className="space-y-1.5 pt-2">
                  {chapters.map((ch, idx) => {
                    const isCompleted = completedChapters.includes(ch.chapterNumber);
                    const isActive = activeChIndex === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => loadChapterContent(idx)}
                        disabled={isGeneratingContent}
                        className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-all duration-200 border-solid ${
                          isActive
                            ? "bg-purple-50/30 border-purple-200 shadow-[0_2px_10px_rgba(124,58,237,0.04)]"
                            : "bg-white border-slate-50 hover:bg-slate-50/50 hover:border-slate-150"
                        } disabled:opacity-50 cursor-pointer outline-none`}
                      >
                        <div className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                          isCompleted
                            ? "bg-emerald-500 text-white"
                            : isActive
                            ? "bg-[#7C3AED] text-white"
                            : "bg-slate-150 text-slate-500 border border-slate-200 border-solid"
                        }`}>
                          {isCompleted ? <Check className="w-3 h-3" /> : ch.chapterNumber}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-extrabold leading-snug line-clamp-2 ${isActive ? "text-[#7C3AED]" : "text-slate-800"}`}>
                            {ch.chapterName}
                          </p>
                          <p className="text-[10px] text-slate-400 font-semibold mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#7C3AED]" />
                            {ch.duration}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
              
              <div className="p-4 border-t border-slate-50 bg-slate-50/30 flex items-center justify-center shrink-0">
                <p className="text-[9px] text-slate-400 font-mono tracking-wide">
                  Course IQ Quest Runner v1.1
                </p>
              </div>
            </aside>

            {/* Main pane containing chapter reading, quiz panels, or loaders */}
            <main className="flex-1 overflow-y-auto bg-slate-50/30 flex flex-col">
              
              {/* If generating/loading content */}
              {isGeneratingContent && (
                <div className="flex-1 flex flex-col items-center justify-center p-8 select-none">
                  <div className="flex flex-col items-center gap-6 max-w-sm text-center">
                    <div className="relative w-20 h-20 flex items-center justify-center">
                      <svg className="w-14 h-14 text-[#7C3AED] animate-spin" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
                        <circle cx="50" cy="50" r="40" strokeOpacity="0.1" />
                        <path d="M50 10 a 40 40 0 0 1 40 40" />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center animate-pulse">
                        <svg className="w-7 h-7 text-[#7C3AED]" viewBox="0 0 100 100" fill="currentColor">
                          <path d="M20,50 C20,30 35,15 50,15 C65,15 80,30 80,50 C80,70 65,85 50,85 C35,85 20,70 20,50 Z" opacity="0.15" />
                          <path d="M35,50 C35,38 45,28 55,28 C65,28 75,38 75,50 C75,62 65,72 55,72 C45,72 35,62 35,50 Z" />
                        </svg>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-slate-800 text-base">Preparing Chapter</h4>
                      <p className="text-xs text-[#7C3AED] font-bold font-mono tracking-wide animate-pulse">{loadingMessage}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Once Content is loaded successfully */}
              {!isGeneratingContent && activeChDetail && (
                <div className="flex-1 max-w-3xl w-full mx-auto p-6 md:p-10 flex flex-col justify-between">
                  
                  {/* Reading Mode */}
                  {!isQuizMode && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                      <div className="space-y-2 border-b border-slate-100 pb-4">
                        <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-widest">
                          Chapter {chapters[activeChIndex].chapterNumber} of {chapters.length}
                        </span>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                          {chapters[activeChIndex].chapterName}
                        </h2>
                        <div className="flex items-center gap-3 pt-1">
                          <span className="flex items-center gap-1 text-xs font-bold text-[#7C3AED]">
                            <Clock className="w-3.5 h-3.5" />
                            {chapters[activeChIndex].duration}
                          </span>
                          {course.addVideo === "Yes" && (
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold px-2 py-0.5 bg-purple-50 text-purple-600 rounded-md border border-purple-100 border-solid">
                              <Video className="w-3 h-3" />
                              Video Lecture
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Real Video Player if Video Included and videoId is available */}
                      {course.addVideo === "Yes" && (
                        activeChDetail.videoId ? (
                          <div className="bg-slate-950 rounded-2xl aspect-video w-full border border-slate-800 border-solid overflow-hidden shadow-md">
                            <iframe
                              className="w-full h-full border-0"
                              src={`https://www.youtube.com/embed/${activeChDetail.videoId}`}
                              title={chapters[activeChIndex].chapterName}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        ) : (
                          <div className="bg-slate-950 rounded-2xl aspect-video w-full border border-slate-800 border-solid flex flex-col items-center justify-center text-center gap-4 relative overflow-hidden group shadow-md select-none">
                            <div className="absolute inset-0 opacity-40 bg-cover bg-center" style={{ backgroundImage: `url(${coverImage})` }} />
                            <div className="absolute inset-0 bg-slate-950/60" />

                            <div className="relative flex flex-col items-center gap-3 z-10 p-4">
                              <div className="w-14 h-14 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center cursor-pointer transition-all active:scale-[0.9] border border-white/20 border-solid backdrop-blur-xs group-hover:scale-105">
                                <Play className="w-6 h-6 text-white fill-white translate-x-0.5" />
                              </div>
                              <div>
                                <p className="text-xs font-extrabold text-white tracking-wide leading-tight">Searching for Tutorial Video...</p>
                                <p className="text-[10px] text-slate-350 font-semibold mt-1">Mastering: {chapters[activeChIndex].chapterName}</p>
                              </div>
                            </div>
                          </div>
                        )
                      )}

                      {/* Detailed Markdown Content */}
                      <article className="prose max-w-none text-slate-700 bg-white border border-slate-100 border-solid rounded-3xl p-6 md:p-8 shadow-sm">
                        {renderMarkdown(activeChDetail.content)}
                      </article>

                      {/* Navigation footer */}
                      <div className="pt-6 flex items-center justify-end border-t border-slate-150 border-solid">
                        <button
                          onClick={() => setIsQuizMode(true)}
                          className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold px-6 py-4 rounded-xl shadow-md shadow-purple-200/50 flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer border-0 outline-none"
                        >
                          Unlock Chapter Quiz
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Quiz Mode */}
                  {isQuizMode && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                      
                      {/* Quiz Banner Header */}
                      <div className="space-y-4 border-b border-slate-100 border-solid pb-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase font-bold text-[#7C3AED] font-mono tracking-widest">
                            Chapter Quiz
                          </span>
                          <span className="text-xs font-bold text-slate-500">
                            Question {currentQuizQIdx + 1} of {activeChDetail.quiz.length}
                          </span>
                        </div>
                        <h2 className="text-xl font-black text-slate-900 tracking-tight leading-snug">
                          {activeChDetail.quiz[currentQuizQIdx].question}
                        </h2>

                        {/* Quiz Progress Visual Bar */}
                        <div className="flex gap-2 pt-1 select-none">
                          {activeChDetail.quiz.map((_, qIndex) => {
                            const isPast = currentQuizQIdx > qIndex;
                            const isCurrent = currentQuizQIdx === qIndex;
                            return (
                              <div
                                key={qIndex}
                                className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
                                  isPast ? "bg-emerald-500" : isCurrent ? "bg-[#7C3AED]" : "bg-slate-200"
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {/* Options selection stack */}
                      <div className="space-y-3 pt-2">
                        {activeChDetail.quiz[currentQuizQIdx].options.map((option, oIdx) => {
                          const isSelected = selectedAnswer === option;
                          const currentQuestion = activeChDetail.quiz[currentQuizQIdx];
                          const isCorrectOption = option === currentQuestion.answer;
                          
                          let optionStyle = "bg-white border-slate-100 text-slate-800 hover:border-slate-350 hover:bg-slate-50/30";
                          if (isSelected) {
                            optionStyle = "bg-purple-50/20 border-purple-600 text-slate-950 font-extrabold shadow-sm";
                          }

                          if (showQuizFeedback) {
                            if (isCorrectOption) {
                              optionStyle = "bg-emerald-50/20 border-emerald-500 text-emerald-800 font-extrabold shadow-[0_0_10px_rgba(16,185,129,0.08)]";
                            } else if (isSelected) {
                              optionStyle = "bg-red-50/20 border-red-500 text-red-800 font-extrabold";
                            } else {
                              optionStyle = "bg-white border-slate-100 text-slate-400 opacity-60";
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              onClick={() => handleSelectAnswer(option)}
                              disabled={showQuizFeedback}
                              className={`w-full text-left p-5 rounded-2xl border border-solid transition-all duration-200 flex items-center justify-between disabled:cursor-not-allowed cursor-pointer outline-none ${optionStyle}`}
                            >
                              <span className="text-sm font-semibold leading-relaxed pr-4">{option}</span>
                              <div className={`w-5 h-5 rounded-full border border-solid flex items-center justify-center flex-shrink-0 transition-colors ${
                                isSelected
                                  ? "border-purple-600 bg-purple-600 text-white"
                                  : "border-slate-300 bg-white"
                              }`}>
                                {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Feedback Banner Box */}
                      {showQuizFeedback && (
                        <div className={`p-5 rounded-2xl border border-solid flex items-start gap-3.5 animate-in slide-in-from-bottom-2 duration-200 ${
                          isAnswerCorrect
                            ? "bg-emerald-50 border-emerald-100 text-emerald-950"
                            : "bg-red-50 border-red-100 text-red-950"
                        }`}>
                          <span className="text-2xl mt-0.5 select-none">{isAnswerCorrect ? "🎉" : "😅"}</span>
                          <div className="flex-1 space-y-1.5">
                            <p className="font-extrabold text-sm">
                              {isAnswerCorrect ? "Awesome! Correct Answer" : "Whoops! That's incorrect"}
                            </p>
                            <p className="text-xs leading-relaxed font-semibold opacity-85">
                              {isAnswerCorrect 
                                ? "Excellent job. You have mastered this concept and are ready to proceed." 
                                : `The correct answer is: "${activeChDetail.quiz[currentQuizQIdx].answer}". Feel free to try again or click proceed to move ahead.`
                              }
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Controller Buttons */}
                      <div className="pt-6 flex items-center justify-between border-t border-slate-150 border-solid">
                        <button
                          type="button"
                          onClick={() => {
                            setIsQuizMode(false);
                            setSelectedAnswer(null);
                            setShowQuizFeedback(false);
                          }}
                          className="border border-slate-200 border-solid hover:bg-slate-50 text-slate-500 font-bold text-xs px-5 py-3.5 rounded-xl cursor-pointer bg-transparent outline-none"
                        >
                          Back to Chapter
                        </button>

                        {!showQuizFeedback ? (
                          <button
                            type="button"
                            onClick={handleSubmitAnswer}
                            disabled={selectedAnswer === null}
                            className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold px-6 py-3.5 rounded-xl disabled:opacity-50 transition-all active:scale-[0.98] cursor-pointer flex items-center gap-1.5 shadow-md shadow-purple-200/50 border-0 outline-none"
                          >
                            Submit Answer
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-3">
                            {!isAnswerCorrect && (
                              <button
                                type="button"
                                onClick={handleRetryQuestion}
                                className="border border-red-200 border-solid hover:bg-red-50 text-red-700 font-bold text-xs px-5 py-3.5 rounded-xl cursor-pointer flex items-center gap-1.5 bg-transparent outline-none"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Retry Question
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={handleNextQuizStep}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold px-6 py-3.5 rounded-xl flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer shadow-md shadow-emerald-200/50 border-0 outline-none"
                            >
                              {currentQuizQIdx < activeChDetail.quiz.length - 1 ? (
                                <>
                                  Next Question
                                  <ArrowRight className="w-4 h-4" />
                                </>
                              ) : (
                                <>
                                  Complete Chapter
                                  <Check className="w-4 h-4" />
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                </div>
              )}

            </main>
          </div>
        </div>
      )}

      {/* ================= COURSE COMPLETED CELEBRATION MODAL ================= */}
      {courseCompleteOverlay && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300 select-none">
          <div className="bg-white border border-slate-100 border-solid rounded-3xl shadow-xl max-w-md w-full overflow-hidden text-center p-8 space-y-6 flex flex-col items-center animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-yellow-50 text-yellow-500 rounded-full flex items-center justify-center border border-yellow-100 border-solid shadow-sm">
              <Trophy className="w-8 h-8 stroke-[2.5]" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Quest Completed!</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Congratulations! You have completed all chapters of <strong className="font-extrabold text-slate-800">{course.name}</strong> and successfully solved all the chapter quizzes.
              </p>
            </div>

            <div className="bg-slate-50/50 border border-slate-100 border-solid rounded-2xl w-full p-4 grid grid-cols-2 divide-x divide-slate-100">
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Chapters Finished</p>
                <p className="text-lg font-black text-slate-800 mt-1">{chapters.length}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Overall XP Level</p>
                <p className="text-lg font-black text-[#7C3AED] mt-1">100% Mastered</p>
              </div>
            </div>

            <button
              onClick={() => {
                setCourseCompleteOverlay(false);
                setIsConsoleOpen(false);
              }}
              className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-extrabold text-sm py-3.5 w-full rounded-xl transition-all active:scale-[0.98] cursor-pointer shadow-md shadow-purple-200/50 border-0 outline-none"
            >
              Return to Curriculum
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

// Simple internal wrapper to replicate Next.js Link element look but allows onClick/stopPropagation
function LinkButton({
  children,
  onClick,
  className,
}: {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button onClick={onClick} className={className}>
      {children}
    </button>
  );
}
