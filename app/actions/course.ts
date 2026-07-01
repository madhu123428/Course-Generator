"use server";

import { db } from "@/db";
import { courses, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { GoogleGenerativeAI } from "@google/generative-ai";
import crypto from "crypto";

interface CourseInput {
  category: string;
  topic: string;
  description?: string;
  difficulty: string;
  duration: string;
  addVideo: string;
  chapters: number;
}

// Ordered list of Gemini model candidates to try. Starts with the latest stable
// models and falls back to older ones if a 404 is encountered.
const GEMINI_MODEL_CANDIDATES = [
  "gemini-2.0-flash",
  "gemini-2.0-flash-exp",
  "gemini-2.5-flash",
  "gemini-1.5-flash-latest",
  "gemini-1.5-flash",
  "gemini-1.5-pro-latest",
  "gemini-pro",
];

/**
 * Robust JSON parsing utility to clean LLM response anomalies (e.g. trailing commas, outer text).
 */
function safeJsonParse(text: string) {
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();

  // Find first '{' and last '}' to strip any preamble or postamble
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    cleaned = cleaned.substring(start, end + 1);
  }

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    // Try cleaning trailing commas before braces or brackets
    try {
      const fixedComma = cleaned
        .replace(/,\s*}/g, "}")
        .replace(/,\s*]/g, "]");
      return JSON.parse(fixedComma);
    } catch (innerErr) {
      throw err; // throw original syntax error if cleanup fails
    }
  }
}

/**
 * Generate a course layout using the Gemini API and persist it in the database.
 * Tries multiple Gemini model candidates until one succeeds, to handle 404s from
 * models unavailable in the current API key region or version.
 */
export async function generateCourseLayoutAction(courseData: CourseInput, clerkId: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing from environment variables. Please add it to your .env.local file."
    );
  }

  if (!courseData.topic || !courseData.category) {
    throw new Error("Course topic and category are required parameters.");
  }

  const prompt = `
Generate a highly descriptive structured course layout based on these parameters:
- Category: ${courseData.category}
- Topic: ${courseData.topic}
- Description: ${courseData.description || "No description provided."}
- Difficulty: ${courseData.difficulty}
- Duration: ${courseData.duration}
- Add Video: ${courseData.addVideo}
- Number of Chapters: ${courseData.chapters}

Your output must be a single valid JSON object representing the course outline. Do NOT wrap it in markdown code blocks (\`\`\`), HTML, or any preamble. Output ONLY raw JSON matching this exact schema:
{
  "courseName": "Detailed title reflecting the topic",
  "courseDescription": "A professional summary of the learning objectives and course coverage",
  "difficulty": "${courseData.difficulty}",
  "duration": "${courseData.duration}",
  "addVideo": "${courseData.addVideo}",
  "chapters": [
    {
      "chapterNumber": 1,
      "chapterName": "Title of the chapter",
      "about": "Specific summary and learning points included in this chapter",
      "duration": "Estimated chapter reading/learning time (e.g. '20 mins')"
    }
  ]
}

Generate exactly ${courseData.chapters} chapters. Ensure the JSON is clean and parsable.
`;

  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError: Error | null = null;

  // Try each candidate model in order until one works
  for (const modelName of GEMINI_MODEL_CANDIDATES) {
    try {
      console.log(`[Gemini] Trying model: ${modelName}`);
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: "application/json",
        },
      });

      const result = await model.generateContent(prompt);
      const text = result.response.text();

      if (!text) {
        throw new Error("No response content received from Gemini model.");
      }

      // Use robust JSON parser
      const layoutJson = safeJsonParse(text);

      console.log(`[Gemini] Success with model: ${modelName}`);

      // Search Unsplash for a gorgeous cover image based on course topic
      const query = courseData.topic || layoutJson.courseName || "education";
      let coverImage: string | null = null;
      try {
        coverImage = await getUnsplashImage(query);
      } catch (imgErr) {
        console.error("[Unsplash] Failed to fetch layout cover image:", imgErr);
      }
      layoutJson.coverImage = coverImage;

      // Generate a unique short course ID slug
      const courseIdSlug = crypto.randomBytes(6).toString("hex");

      // Persist course record — the full Gemini JSON output is stored in the `layout` JSONB column
      const newCourseRecord = await db
        .insert(courses)
        .values({
          courseId: courseIdSlug,
          name: layoutJson.courseName || courseData.topic,
          category: courseData.category,
          topic: courseData.topic,
          description: layoutJson.courseDescription || courseData.description || "",
          difficulty: courseData.difficulty,
          duration: courseData.duration,
          addVideo: courseData.addVideo,
          chaptersCount: Array.isArray(layoutJson.chapters)
            ? layoutJson.chapters.length
            : courseData.chapters,
          // Full Gemini JSON response saved as JSONB
          layout: layoutJson,
          createdBy: clerkId,
        })
        .returning();

      return newCourseRecord[0];
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const isFallbackError =
        err instanceof SyntaxError ||
        message.toLowerCase().includes("json") ||
        message.toLowerCase().includes("syntaxerror") ||
        message.includes("404") ||
        message.toLowerCase().includes("not found") ||
        message.includes("429") ||
        message.toLowerCase().includes("quota") ||
        message.toLowerCase().includes("limit exceeded") ||
        message.toLowerCase().includes("resource exhausted") ||
        message.toLowerCase().includes("too many requests") ||
        message.includes("503") ||
        message.toLowerCase().includes("service unavailable") ||
        message.toLowerCase().includes("high demand") ||
        message.toLowerCase().includes("temporary");

      if (isFallbackError) {
        console.warn(`[Gemini] Model "${modelName}" failed due to rate/quota/json issue, trying next...`);
        lastError = err instanceof Error ? err : new Error(message);
        continue;
      }
      // For any other error (auth, DB, JSON parse), throw immediately
      console.error(`[Gemini] Non-recoverable error with model "${modelName}":`, err);
      throw new Error(`Failed to generate course layout: ${message}`);
    }
  }

  // All candidates exhausted
  throw new Error(
    `Failed to generate course layout: all Gemini model candidates returned errors (quota/404). ` +
    `Last error: ${lastError?.message ?? "unknown"}. ` +
    `Please verify your GEMINI_API_KEY is valid and has access to one of: ${GEMINI_MODEL_CANDIDATES.join(", ")}`
  );
}

/**
 * Retrieve all courses created by a specific user Clerk ID.
 */
export async function getUserCourses(clerkId: string) {
  try {
    return await db
      .select()
      .from(courses)
      .where(eq(courses.createdBy, clerkId))
      .orderBy(desc(courses.createdAt));
  } catch (error) {
    console.error("Failed to fetch user courses:", error);
    return [];
  }
}

/**
 * Retrieve a specific course by its unique layout ID slug.
 */
export async function getCourseById(courseId: string) {
  try {
    const result = await db
      .select()
      .from(courses)
      .where(eq(courses.courseId, courseId));
    return result[0] || null;
  } catch (error) {
    console.error(`Failed to fetch course ID ${courseId}:`, error);
    return null;
  }
}

/**
 * Search Unsplash for a query and return the first image URL.
 */
export async function getUnsplashImage(query: string) {
  try {
    const response = await fetch(
      `https://unsplash.com/s/photos/${encodeURIComponent(query)}`,
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
      }
    );
    const html = await response.text();
    // Regex matches the first Unsplash image URL in the page source
    const match = html.match(/https:\/\/images\.unsplash\.com\/photo-([a-zA-Z0-9_-]+)\?[^"'\s\)]+/);
    if (match) {
      const cleanUrl = match[0].split("&")[0].split("?")[0];
      const finalized = `${cleanUrl}?q=80&w=600&auto=format&fit=crop`;
      console.log(`[Unsplash Search] Found coverImage: ${finalized} for query: ${query}`);
      return finalized;
    }
    return null;
  } catch (error) {
    console.error(`[Unsplash Search] Failed for query "${query}":`, error);
    return null;
  }
}

/**
 * Fetch and cache course thumbnail dynamically for self-healing of older records.
 */
export async function getAndCacheCourseThumbnail(courseId: string, courseName: string) {
  try {
    const course = await getCourseById(courseId);
    if (!course) return null;

    const layout = (course.layout as any) || {};
    if (layout.coverImage) {
      return layout.coverImage;
    }

    const coverImage = await getUnsplashImage(course.topic || courseName);
    if (coverImage) {
      layout.coverImage = coverImage;
      await db
        .update(courses)
        .set({
          layout,
        })
        .where(eq(courses.courseId, courseId));
    }
    return coverImage;
  } catch (err) {
    console.error("Failed to fetch and cache course thumbnail:", err);
    return null;
  }
}

/**
 * Search YouTube for a query and return the videoId of the first result.
 */
export async function getYoutubeVideo(query: string) {
  try {
    const response = await fetch(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
      }
    );
    const html = await response.text();
    const match = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
    if (match) {
      console.log(`[YouTube Search] Found videoId: ${match[1]} for query: ${query}`);
      return match[1];
    }
    return null;
  } catch (error) {
    console.error(`[YouTube Search] Failed for query: ${query}:`, error);
    return null;
  }
}

/**
 * Generate (or retrieve if already cached) chapter content and quiz using Gemini.
 */
export async function generateChapterContentAction(
  courseId: string,
  chapterNumber: number,
  topic: string,
  chapterName: string,
  about: string
) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from environment variables.");
  }

  // 1. Fetch course
  const course = await getCourseById(courseId);
  if (!course) {
    throw new Error("Course not found.");
  }

  // 2. Check cache
  const cachedContent = (course.chaptersContent as Record<string, any>) || {};
  if (cachedContent[String(chapterNumber)]) {
    const cachedData = cachedContent[String(chapterNumber)];
    // Migration: if video is enabled but videoId is missing, fetch and cache it now
    if (course.addVideo === "Yes" && !cachedData.videoId) {
      console.log(`[Cache Migration] Fetching missing videoId for cached Chapter ${chapterNumber}`);
      const videoId = await getYoutubeVideo(`${course.name} ${chapterName}`);
      if (videoId) {
        cachedData.videoId = videoId;
        cachedContent[String(chapterNumber)] = cachedData;
        await db
          .update(courses)
          .set({
            chaptersContent: cachedContent,
          })
          .where(eq(courses.courseId, courseId));
      }
    }
    return cachedData;
  }

  // 3. Generate content via Gemini
  const prompt = `
Generate detailed learning content and a quiz for Chapter ${chapterNumber} of the course "${course.name}" on topic "${topic}".
Chapter Details:
- Chapter Title: ${chapterName}
- Focus / About: ${about}

Please generate the learning content in beautiful, clear Markdown format. Ensure you explain concepts thoroughly, and include code snippets with language formatting if applicable. Make the content comprehensive and engaging.

Also generate a multiple-choice quiz with exactly 3 questions based on the content. Each question must have:
- "question": text of the question
- "options": an array of 4 options (strings)
- "answer": the correct option (must exactly match one of the 4 options in the options array)

Your output must be a single valid JSON object. Do NOT wrap it in markdown code blocks (\`\`\`), HTML, or any preamble. Output ONLY raw JSON matching this exact schema:
{
  "content": "Detailed chapter learning material in Markdown format...",
  "quiz": [
    {
      "question": "Question text?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Option B"
    }
  ]
}
`;

  const genAI = new GoogleGenerativeAI(apiKey);
  let lastError: Error | null = null;

  for (const modelName of GEMINI_MODEL_CANDIDATES) {
    try {
      console.log(`[Gemini Content] Trying model: ${modelName}`);
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: "application/json",
        },
      });

      const result = await model.generateContent(prompt);
      const text = result.response.text();

      if (!text) {
        throw new Error("No response content received from Gemini model.");
      }

      const layoutJson = safeJsonParse(text);

      console.log(`[Gemini Content] Success with model: ${modelName}`);

      // Search YouTube video if video is requested for the course
      let videoId: string | null = null;
      if (course.addVideo === "Yes") {
        videoId = await getYoutubeVideo(`${course.name} ${chapterName}`);
      }
      layoutJson.videoId = videoId;

      // Save to database
      cachedContent[String(chapterNumber)] = layoutJson;
      await db
        .update(courses)
        .set({
          chaptersContent: cachedContent,
        })
        .where(eq(courses.courseId, courseId));

      return layoutJson;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const isFallbackError =
        err instanceof SyntaxError ||
        message.toLowerCase().includes("json") ||
        message.toLowerCase().includes("syntaxerror") ||
        message.includes("404") ||
        message.toLowerCase().includes("not found") ||
        message.includes("429") ||
        message.toLowerCase().includes("quota") ||
        message.toLowerCase().includes("limit exceeded") ||
        message.toLowerCase().includes("resource exhausted") ||
        message.toLowerCase().includes("too many requests") ||
        message.includes("503") ||
        message.toLowerCase().includes("service unavailable") ||
        message.toLowerCase().includes("high demand") ||
        message.toLowerCase().includes("temporary");

      if (isFallbackError) {
        console.warn(`[Gemini Content] Model "${modelName}" failed due to rate/quota/json issue, trying next...`);
        lastError = err instanceof Error ? err : new Error(message);
        continue;
      }
      console.error(`[Gemini Content] Non-recoverable error with model "${modelName}":`, err);
      throw new Error(`Failed to generate chapter content: ${message}`);
    }
  }

  throw new Error(`Failed to generate chapter content: all models returned errors (quota/404). Last error: ${lastError?.message}`);
}

/**
 * Mark a chapter as complete.
 */
export async function markChapterCompleteAction(courseId: string, chapterNumber: number) {
  try {
    const course = await getCourseById(courseId);
    if (!course) throw new Error("Course not found");

    const currentCompleted = Array.isArray(course.completedChapters)
      ? (course.completedChapters as number[])
      : [];

    if (!currentCompleted.includes(chapterNumber)) {
      currentCompleted.push(chapterNumber);
    }

    await db
      .update(courses)
      .set({
        completedChapters: currentCompleted,
      })
      .where(eq(courses.courseId, courseId));

    return currentCompleted;
  } catch (error) {
    console.error("Failed to mark chapter complete:", error);
    throw error;
  }
}

/**
 * Update course name and description.
 */
export async function updateCourseDetailsAction(courseId: string, name: string, description: string) {
  try {
    const course = await getCourseById(courseId);
    if (!course) throw new Error("Course not found");

    const layout = (course.layout as any) || {};
    layout.courseName = name;
    layout.courseDescription = description;

    await db
      .update(courses)
      .set({
        name,
        description,
        layout,
      })
      .where(eq(courses.courseId, courseId));

    return { name, description, layout };
  } catch (error) {
    console.error("Failed to update course details:", error);
    throw error;
  }
}

/**
 * Update specific chapter title and summary.
 */
export async function updateChapterDetailsAction(
  courseId: string,
  chapterNumber: number,
  chapterName: string,
  about: string
) {
  try {
    const course = await getCourseById(courseId);
    if (!course) throw new Error("Course not found");

    const layout = (course.layout as any) || {};
    if (Array.isArray(layout.chapters)) {
      layout.chapters = layout.chapters.map((ch: any) => {
        if (Number(ch.chapterNumber) === Number(chapterNumber)) {
          return { ...ch, chapterName, about };
        }
        return ch;
      });
    }

    await db
      .update(courses)
      .set({
        layout,
      })
      .where(eq(courses.courseId, courseId));

    return layout;
  } catch (error) {
    console.error("Failed to update chapter details:", error);
    throw error;
  }
}

/**
 * Retrieve all public courses generated by all users, left-joined with creator metadata.
 */
export async function getAllCoursesWithCreators() {
  try {
    const results = await db
      .select({
        course: courses,
        creator: {
          username: users.username,
          email: users.email,
        }
      })
      .from(courses)
      .leftJoin(users, eq(courses.createdBy, users.clerkId))
      .orderBy(desc(courses.createdAt));
      
    return results;
  } catch (error) {
    console.error("Failed to fetch all courses with creators:", error);
    return [];
  }
}

/**
 * Delete a course record by its courseId.
 */
export async function deleteCourseAction(courseId: string) {
  try {
    await db.delete(courses).where(eq(courses.courseId, courseId));
    return { success: true };
  } catch (error) {
    console.error(`Failed to delete course ${courseId}:`, error);
    throw error;
  }
}

