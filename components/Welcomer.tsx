"use client";

import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  ArrowRight, 
  Zap, 
  CheckCircle2, 
  Smartphone,
  Sliders,
  BookOpen,
  MessageSquare,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

interface WelcomerProps {
  onStart: (data: { username: string; path: string }) => void;
}

const LEARNING_PATHS = [
  { id: "frontend", title: "React Champion", accent: "from-cyan-400 to-blue-500", desc: "React 19 & state" },
  { id: "nextjs", title: "Next.js Vanguard", accent: "from-purple-400 to-pink-500", desc: "App Router & SSR" },
  { id: "fullstack", title: "Full Stack Wizard", accent: "from-amber-400 to-orange-500", desc: "DBs, API & security" },
  { id: "ai", title: "AI Architect", accent: "from-emerald-400 to-teal-500", desc: "Gemini API & agents" },
];

export default function Welcomer({ onStart }: WelcomerProps) {
  const { isSignedIn, user: clerkUser } = useUser();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [selectedPath, setSelectedPath] = useState("frontend");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (clerkUser) {
      const name = clerkUser.username || clerkUser.emailAddresses[0]?.emailAddress.split("@")[0] || "Hero";
      const timer = setTimeout(() => {
        setUsername(name);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [clerkUser]);

  const handleAction = () => {
    if (!isSignedIn) {
      router.push("/sign-in");
    } else {
      router.push("/dashboard");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    setIsSubmitting(true);
    setTimeout(() => {
      onStart({
        username: username.trim(),
        path: selectedPath,
      });
      setIsSubmitting(false);
      setIsOpen(false);
    }, 800);
  };

  return (
    <div 
      className="relative min-h-screen w-full bg-white text-slate-800 flex flex-col justify-between font-sans select-none overflow-x-hidden"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='93' viewBox='0 0 80 93'%3E%3Cpath d='M40 0L80 23v46L40 92 0 69V23L40 0zM0 23.3l40-23 40 23v46.4l-40 23.1-40-23.1v-46.4zM40 1.2L1.1 23.6v44.8L40 90.8l38.9-22.4V23.6L40 1.2z' fill='%23f1f5f9' fill-opacity='0.65' fill-rule='evenodd'/%3E%3C/svg%3E")`,
        backgroundSize: "60px 70px"
      }}
    >
      {/* ================= HEADER / NAVIGATION ================= */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center gap-2">
          {/* Exact alpha wave purple icon representation */}
          <div className="relative w-8 h-8 flex items-center justify-center">
            <svg className="w-7 h-7 text-purple-600" viewBox="0 0 100 100" fill="currentColor">
              {/* Overlapping smooth waves/curves icon */}
              <path d="M20,50 C20,30 35,15 50,15 C65,15 80,30 80,50 C80,70 65,85 50,85 C35,85 20,70 20,50 Z" opacity="0.15" />
              <path d="M35,50 C35,38 45,28 55,28 C65,28 75,38 75,50 C75,62 65,72 55,72 C45,72 35,62 35,50 Z" opacity="0.6" />
              <path d="M15,60 C25,40 40,25 60,25 C75,25 85,38 85,55 C85,68 75,78 60,78 C40,78 25,68 15,60 Z" className="text-purple-600" fillRule="evenodd" />
            </svg>
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800 font-sans">
            Course IQ
          </span>
        </div>

        <button 
          onClick={handleAction}
          className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold px-4.5 py-2.5 rounded-lg shadow-sm transition-all cursor-pointer"
        >
          {isSignedIn ? "Initialize Track" : "Get Started"}
        </button>
      </header>

      {/* ================= HERO SECTION ================= */}
      <main className="flex-1 max-w-5xl mx-auto px-6 flex flex-col items-center justify-center text-center py-24 z-10">
        {/* Hero Headline */}
        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight leading-tight max-w-3xl font-sans">
          AI Course <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Generator</span>
        </h1>

        {/* Hero Subtitle */}
        <p className="mt-6 text-base md:text-lg text-slate-500 max-w-2xl font-light leading-relaxed font-sans">
          Revolutionize your Course creation with our AI-powered app, delivering engaging and high-quality courses in seconds.
        </p>

        {/* Hero CTA Button */}
        <button
          onClick={handleAction}
          className="mt-8 inline-flex items-center justify-center gap-2 bg-[#4F46E5] hover:bg-indigo-700 text-white font-bold text-sm px-7 py-3.5 rounded-lg shadow-lg shadow-indigo-100 hover:shadow-xl hover:shadow-indigo-200 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer font-sans"
        >
          Get started 
          <span className="text-xs font-bold">&gt;</span>
        </button>
      </main>

      {/* ================= FEATURES GRID ================= */}
      <section className="w-full max-w-7xl mx-auto px-6 py-16 border-t border-slate-100 bg-slate-50/50 backdrop-blur-sm z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Feature 1 */}
          <div className="space-y-4 font-sans">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-indigo-600 flex items-center justify-center shadow-inner">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">25+ templates</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Responsive, and mobile-first project on the web.
            </p>
            <button onClick={handleAction} className="text-xs font-bold text-indigo-600 hover:text-indigo-750 inline-flex items-center gap-1 cursor-pointer">
              Learn more <span>&gt;</span>
            </button>
          </div>

          {/* Feature 2 */}
          <div className="space-y-4 font-sans">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-indigo-600 flex items-center justify-center shadow-inner">
              <Sliders className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">Customizable</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Components are easily customized and extendable.
            </p>
            <button onClick={handleAction} className="text-xs font-bold text-indigo-600 hover:text-indigo-750 inline-flex items-center gap-1 cursor-pointer">
              Learn more <span>&gt;</span>
            </button>
          </div>

          {/* Feature 3 */}
          <div className="space-y-4 font-sans">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-indigo-600 flex items-center justify-center shadow-inner">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">Free to Use</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every component and plugin is well documented.
            </p>
            <button onClick={handleAction} className="text-xs font-bold text-indigo-600 hover:text-indigo-750 inline-flex items-center gap-1 cursor-pointer">
              Learn more <span>&gt;</span>
            </button>
          </div>

          {/* Feature 4 */}
          <div className="space-y-4 font-sans">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-indigo-600 flex items-center justify-center shadow-inner">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-base text-slate-900">24/7 Support</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Contact us 24 hours a day, 7 days a week.
            </p>
            <button onClick={handleAction} className="text-xs font-bold text-indigo-600 hover:text-indigo-750 inline-flex items-center gap-1 cursor-pointer">
              Learn more <span>&gt;</span>
            </button>
          </div>

        </div>
      </section>

      {/* ================= ONBOARDING MODAL OVERLAY ================= */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setIsOpen(false)}
          />

          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-10 p-6 md:p-8 animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 mb-6 pr-6 font-sans">
              <h3 className="text-xl font-bold text-slate-900">Initialize Sandbox</h3>
              <p className="text-xs text-slate-500">Pick your name and starting quest track to launch</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="space-y-2 font-sans">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                  Hero Profile
                </Label>
                <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800">
                  {clerkUser?.imageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img 
                      src={clerkUser.imageUrl} 
                      alt={username} 
                      className="w-10 h-10 rounded-full border border-slate-100 shadow-sm"
                    />
                  )}
                  <div>
                    <p className="text-[10px] text-slate-400 font-mono tracking-wider">SIGNED IN AS</p>
                    <p className="text-sm font-bold text-slate-800">{username}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 font-sans">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Select Track
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  {LEARNING_PATHS.map((path) => {
                    const isSelected = selectedPath === path.id;
                    return (
                      <button
                        key={path.id}
                        type="button"
                        onClick={() => setSelectedPath(path.id)}
                        className={`relative p-3 rounded-xl border text-left flex flex-col justify-between h-20 transition-all duration-300 outline-none ${
                          isSelected 
                            ? "bg-indigo-50/50 border-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.08)]" 
                            : "bg-slate-50/50 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex justify-between items-start w-full">
                          <span className="font-bold text-xs text-slate-900">{path.title}</span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />}
                        </div>
                        <span className="text-[9px] text-slate-400 leading-tight">{path.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting || !username.trim()}
                className={`w-full h-11 text-white font-bold text-xs tracking-wider uppercase rounded-lg flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
                  username.trim()
                    ? "bg-indigo-600 hover:bg-indigo-750"
                    : "bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Zap className="w-4 h-4 text-white animate-bounce" />
                    Starting Sandbox...
                  </>
                ) : (
                  <>
                    Enter Sandbox
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
