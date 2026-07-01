"use client";

import React, { useState, useEffect } from "react";
import Welcomer from "@/components/Welcomer";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { getUserByUsername, createUserProfile } from "@/app/actions/user";

export default function Home() {
  const { isLoaded, isSignedIn, user: clerkUser } = useUser();
  const router = useRouter();
  const [isLoadingDb, setIsLoadingDb] = useState(true);

  // Sync / check with DB if signed in
  useEffect(() => {
    async function checkProfile() {
      if (isSignedIn && clerkUser) {
        setIsLoadingDb(true);
        const name = clerkUser.username || clerkUser.emailAddresses[0]?.emailAddress.split("@")[0] || "";
        const profile = await getUserByUsername(name);
        if (profile) {
          router.push("/dashboard");
        } else {
          // Auto-create profile in database and redirect to dashboard
          const email = clerkUser.emailAddresses[0]?.emailAddress || "";
          const clerkId = clerkUser.id;
          try {
            await createUserProfile({
              username: name,
              path: "frontend",
              email,
              clerkId,
            });
            router.push("/dashboard");
          } catch (err) {
            console.error("Auto-creating user profile failed:", err);
            setIsLoadingDb(false);
          }
        }
      } else {
        setIsLoadingDb(false);
      }
    }
    if (isLoaded) {
      checkProfile();
    }
  }, [isLoaded, isSignedIn, clerkUser, router]);

  const handleStart = async (data: { username: string; path: string }) => {
    setIsLoadingDb(true);
    const email = clerkUser?.emailAddresses[0]?.emailAddress || "";
    const clerkId = clerkUser?.id || "";
    try {
      await createUserProfile({
        username: data.username,
        path: data.path,
        email,
        clerkId,
      });
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setIsLoadingDb(false);
    }
  };

  // Render a polished loading screen while checking database sync status
  if (!isLoaded || (isSignedIn && isLoadingDb)) {
    return (
      <div className="relative min-h-screen w-full flex flex-col items-center justify-center bg-white text-slate-800 overflow-hidden font-sans">
        {/* Loading Spinner */}
        <div className="flex flex-col items-center gap-4 z-10">
          <div className="relative w-16 h-16 flex items-center justify-center animate-pulse">
            <svg className="w-12 h-12 text-purple-600 animate-spin" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
              <circle cx="50" cy="50" r="40" strokeOpacity="0.1" />
              <path d="M50 10 a 40 40 0 0 1 40 40" />
            </svg>
          </div>
          <p className="text-xs font-mono tracking-widest text-slate-400 uppercase">Checking Quest Profile...</p>
        </div>
      </div>
    );
  }

  return <Welcomer onStart={handleStart} />;
}
