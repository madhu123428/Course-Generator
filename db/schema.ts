import { pgTable, serial, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  path: text("path").default("frontend").notNull(),
  email: text("email").notNull().unique(),
  clerkId: text("clerk_id").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  courseId: text("course_id").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  topic: text("topic").notNull(),
  description: text("description"),
  difficulty: text("difficulty").notNull(),
  duration: text("duration").notNull(),
  addVideo: text("add_video").default("Yes").notNull(),
  chaptersCount: integer("chapters_count").default(4).notNull(),
  layout: jsonb("layout").notNull(),
  createdBy: text("created_by").notNull(), // Creator Clerk user ID
  createdAt: timestamp("created_at").defaultNow().notNull(),
  chaptersContent: jsonb("chapters_content"),
  completedChapters: jsonb("completed_chapters").default([]),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Course = typeof courses.$inferSelect;
export type NewCourse = typeof courses.$inferInsert;
