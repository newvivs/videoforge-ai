import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const videoProjects = pgTable("video_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  prompt: text("prompt"),
  duration: integer("duration").notNull().default(10),
  aspectRatio: text("aspect_ratio").notNull().default("16:9"),
  style: text("style").notNull().default("cinematic"),
  status: text("status").notNull().default("pending"),
  progress: integer("progress").notNull().default(0),
  imageUrls: jsonb("image_urls").$type<string[]>().notNull().default([]),
  thumbnailUrl: text("thumbnail_url"),
  videoUrl: text("video_url"),
  externalRequestId: text("external_request_id"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertVideoProjectSchema = createInsertSchema(videoProjects)
  .pick({
    title: true,
    prompt: true,
    duration: true,
    aspectRatio: true,
    style: true,
    imageUrls: true,
  })
  .extend({
    prompt: z.string().min(10, "Please provide a clear description of your video (at least 10 characters)"),
    imageUrls: z.array(z.string().url()).min(3, "Please upload at least 3 images to create a video").max(10, "Maximum 10 images allowed"),
  });

export type InsertVideoProject = z.infer<typeof insertVideoProjectSchema>;

export const MIN_IMAGES_REQUIRED = 3;
export const MIN_PROMPT_LENGTH = 10;
export type VideoProject = typeof videoProjects.$inferSelect;

export const videoProjectStatusSchema = z.enum([
  "pending",
  "uploading",
  "processing",
  "generating",
  "finalizing",
  "complete",
  "failed",
]);

export type VideoProjectStatus = z.infer<typeof videoProjectStatusSchema>;
