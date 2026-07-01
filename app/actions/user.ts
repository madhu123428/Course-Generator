"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

/**
 * Fetch a user profile by username.
 */
export async function getUserByUsername(username: string) {
  if (!username) return null;
  try {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("Error fetching user by username:", error);
    return null;
  }
}

/**
 * Create a new user profile with starting quests stats.
 */
export async function createUserProfile(data: { username: string; path: string; email: string; clerkId: string }) {
  if (!data.username || !data.path || !data.email || !data.clerkId) {
    throw new Error("Username, path, email, and clerkId are required");
  }

  try {
    const result = await db
      .insert(users)
      .values({
        username: data.username,
        path: data.path,
        email: data.email,
        clerkId: data.clerkId,
      })
      .returning();
      
    return result[0];
  } catch (error) {
    console.error("Error creating user profile in DB:", error);
    throw new Error("Failed to initialize user profile in database.");
  }
}
