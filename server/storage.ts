import { db } from "./db";
import { videoProjects, type InsertVideoProject, type VideoProject } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  createVideoProject(project: InsertVideoProject): Promise<VideoProject>;
  getVideoProject(id: string): Promise<VideoProject | undefined>;
  getAllVideoProjects(): Promise<VideoProject[]>;
  updateVideoProject(id: string, updates: Partial<VideoProject>): Promise<VideoProject | undefined>;
  deleteVideoProject(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async createVideoProject(project: InsertVideoProject): Promise<VideoProject> {
    const [created] = await db.insert(videoProjects).values({
      title: project.title,
      prompt: project.prompt,
      duration: project.duration,
      aspectRatio: project.aspectRatio,
      style: project.style,
      imageUrls: project.imageUrls,
    }).returning();
    return created;
  }

  async getVideoProject(id: string): Promise<VideoProject | undefined> {
    const [project] = await db.select().from(videoProjects).where(eq(videoProjects.id, id));
    return project;
  }

  async getAllVideoProjects(): Promise<VideoProject[]> {
    return db.select().from(videoProjects).orderBy(desc(videoProjects.createdAt));
  }

  async updateVideoProject(id: string, updates: Partial<VideoProject>): Promise<VideoProject | undefined> {
    const [updated] = await db.update(videoProjects)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(videoProjects.id, id))
      .returning();
    return updated;
  }

  async deleteVideoProject(id: string): Promise<boolean> {
    const result = await db.delete(videoProjects).where(eq(videoProjects.id, id));
    return true;
  }
}

export const storage = new DatabaseStorage();
