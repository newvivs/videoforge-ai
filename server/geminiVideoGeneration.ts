import { GoogleGenAI } from "@google/genai";
import { db } from "./db";
import { videoProjects } from "@shared/schema";
import { eq } from "drizzle-orm";
import { objectStorageClient } from "./objectStorage";
import { randomUUID } from "crypto";

// Using Gemini Veo 2 for video generation
// Reference: blueprint:javascript_gemini
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

interface VideoGenerationResult {
  videoUrl?: string;
  status: string;
  progress: number;
  error?: string;
}

export class GeminiVideoGenerationService {
  private ai: GoogleGenAI;

  constructor() {
    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not set. Please add your Gemini API key to secrets.");
    }
    this.ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  }

  async startGeneration(
    projectId: string,
    imageUrls: string[],
    prompt: string,
    settings: {
      duration: number;
      aspectRatio: string;
      style: string;
    }
  ): Promise<string> {
    const firstImageUrl = imageUrls[0];

    const stylePrompts: Record<string, string> = {
      cinematic: "cinematic, professional, smooth camera movements, dramatic lighting",
      dynamic: "dynamic motion, energetic transitions, fast-paced",
      smooth: "smooth, calm, gentle transitions, relaxing",
      energetic: "high energy, vibrant, exciting movements",
      minimal: "minimalist, clean, simple transitions",
    };

    const fullPrompt = `${prompt || "Create a beautiful video from this image"}. Style: ${stylePrompts[settings.style] || stylePrompts.cinematic}`;

    try {
      await db.update(videoProjects)
        .set({
          status: "processing",
          progress: 10,
          updatedAt: new Date(),
        })
        .where(eq(videoProjects.id, projectId));

      const imageResponse = await fetch(firstImageUrl);
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch image: ${imageResponse.status}`);
      }
      const imageBuffer = await imageResponse.arrayBuffer();
      const base64Image = Buffer.from(imageBuffer).toString("base64");
      let mimeType = imageResponse.headers.get("content-type") || "image/jpeg";
      
      // Gemini Veo 2 only supports image/jpeg and image/png
      // Force unsupported formats (heic, webp, etc.) to jpeg
      if (!["image/jpeg", "image/png"].includes(mimeType)) {
        console.log(`[Gemini] Unsupported mime type "${mimeType}", forcing to image/jpeg`);
        mimeType = "image/jpeg";
      }

      await db.update(videoProjects)
        .set({
          status: "generating",
          progress: 30,
          updatedAt: new Date(),
        })
        .where(eq(videoProjects.id, projectId));

      const aspectRatioMap: Record<string, string> = {
        "16:9": "16:9",
        "9:16": "9:16",
        "1:1": "1:1",
        "4:5": "16:9",
      };

      this.generateVideoAsync(projectId, fullPrompt, base64Image, mimeType, settings, aspectRatioMap);

      return projectId;
    } catch (error) {
      console.error("Error starting Gemini video generation:", error);
      await db.update(videoProjects)
        .set({
          status: "failed",
          errorMessage: error instanceof Error ? error.message : "Unknown error",
          updatedAt: new Date(),
        })
        .where(eq(videoProjects.id, projectId));
      throw error;
    }
  }

  private async generateVideoAsync(
    projectId: string,
    prompt: string,
    base64Image: string,
    mimeType: string,
    settings: { duration: number; aspectRatio: string; style: string },
    aspectRatioMap: Record<string, string>
  ): Promise<void> {
    try {
      const progressUpdates = [
        { progress: 40, delay: 5000 },
        { progress: 50, delay: 10000 },
        { progress: 60, delay: 15000 },
        { progress: 70, delay: 20000 },
        { progress: 80, delay: 25000 },
      ];

      for (const update of progressUpdates) {
        setTimeout(async () => {
          try {
            const project = await db.query.videoProjects.findFirst({
              where: eq(videoProjects.id, projectId),
            });
            if (project && project.status === "generating") {
              await db.update(videoProjects)
                .set({ progress: update.progress, updatedAt: new Date() })
                .where(eq(videoProjects.id, projectId));
            }
          } catch (e) {
            console.error("Error updating progress:", e);
          }
        }, update.delay);
      }

      console.log(`[Gemini] Starting video generation for project ${projectId}`);
      console.log(`[Gemini] Prompt: ${prompt}`);
      console.log(`[Gemini] Image mimeType: ${mimeType}, base64 length: ${base64Image.length}`);
      console.log(`[Gemini] Config: aspectRatio=${aspectRatioMap[settings.aspectRatio] || "16:9"}, duration=${settings.duration <= 5 ? 5 : 8}s`);

      let operation = await this.ai.models.generateVideos({
        model: "veo-2.0-generate-001",
        prompt: prompt,
        image: {
          imageBytes: base64Image,
          mimeType: mimeType,
        },
        config: {
          aspectRatio: aspectRatioMap[settings.aspectRatio] || "16:9",
          numberOfVideos: 1,
          durationSeconds: settings.duration <= 5 ? 5 : 8,
          personGeneration: "allow_adult",
        },
      });

      console.log(`[Gemini] Operation started, done=${operation.done}`);

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await this.ai.operations.getVideosOperation({ operation });
        console.log(`[Gemini] Polling... done=${operation.done}`);
      }

      console.log(`[Gemini] Operation complete. Full operation keys:`, Object.keys(operation));
      console.log(`[Gemini] Operation complete. Response:`, JSON.stringify(operation.response, null, 2));
      console.log(`[Gemini] Operation complete. Full operation:`, JSON.stringify(operation, null, 2));

      const videos = operation.response?.generatedVideos;
      if (videos && videos.length > 0 && videos[0].video?.uri) {
        const project = await db.query.videoProjects.findFirst({
          where: eq(videoProjects.id, projectId),
        });
        
        // Download video from Gemini (requires API key) and upload to our storage
        const geminiVideoUrl = videos[0].video.uri;
        let publicVideoUrl = geminiVideoUrl;
        
        try {
          // Download the video with API key authentication
          const videoResponse = await fetch(`${geminiVideoUrl}&key=${GEMINI_API_KEY}`);
          if (videoResponse.ok) {
            const videoBuffer = await videoResponse.arrayBuffer();
            
            // Upload to object storage
            const privateObjectDir = process.env.PRIVATE_OBJECT_DIR || "";
            if (privateObjectDir) {
              const videoId = randomUUID();
              const videoPath = `${privateObjectDir}/videos/${videoId}.mp4`;
              const pathParts = videoPath.split("/").filter(p => p);
              const bucketName = pathParts[0];
              const objectName = pathParts.slice(1).join("/");
              
              const bucket = objectStorageClient.bucket(bucketName);
              const file = bucket.file(objectName);
              
              await file.save(Buffer.from(videoBuffer), {
                contentType: "video/mp4",
                resumable: false,
              });
              
              // Set the public URL through our server
              publicVideoUrl = `/objects/videos/${videoId}.mp4`;
            }
          } else {
            console.error("Failed to download video from Gemini:", videoResponse.status);
          }
        } catch (downloadError) {
          console.error("Error downloading/uploading video:", downloadError);
          // Fall back to original Gemini URL (may not work in browser)
        }
        
        await db.update(videoProjects)
          .set({
            status: "complete",
            progress: 100,
            videoUrl: publicVideoUrl,
            thumbnailUrl: project?.imageUrls[0] || null,
            updatedAt: new Date(),
          })
          .where(eq(videoProjects.id, projectId));
      } else {
        const response = operation.response as any;
        let errorMessage = "No video generated. Gemini could not create a video from the provided images and description. Try using clearer images or a different description.";
        
        if (response?.raiMediaFilteredCount && response.raiMediaFilteredCount > 0) {
          const reasons = response.raiMediaFilteredReasons;
          errorMessage = "Your video was blocked by Gemini's content safety filter. Try rephrasing your description or using different images.";
          if (reasons && reasons.length > 0) {
            console.log(`[Gemini] RAI filter reasons: ${JSON.stringify(reasons)}`);
          }
        } else if (!response) {
          errorMessage = "Gemini returned an empty response. This can happen when content is flagged by safety filters. Try different images or rephrase your description to avoid references to children or sensitive topics.";
          console.log(`[Gemini] Empty/undefined response for project ${projectId}`);
        }
        
        console.log(`[Gemini] No video in response for project ${projectId}: ${errorMessage}`);
        
        await db.update(videoProjects)
          .set({
            status: "failed",
            errorMessage,
            updatedAt: new Date(),
          })
          .where(eq(videoProjects.id, projectId));
      }
    } catch (error) {
      console.error("Error in async video generation:", error);
      await db.update(videoProjects)
        .set({
          status: "failed",
          errorMessage: error instanceof Error ? error.message : "Unknown error during generation",
          updatedAt: new Date(),
        })
        .where(eq(videoProjects.id, projectId));
    }
  }

  async checkStatus(projectId: string): Promise<VideoGenerationResult> {
    try {
      const project = await db.query.videoProjects.findFirst({
        where: eq(videoProjects.id, projectId),
      });

      if (!project) {
        return { status: "failed", progress: 0, error: "Project not found" };
      }

      return {
        status: project.status,
        progress: project.progress,
        videoUrl: project.videoUrl || undefined,
        error: project.errorMessage || undefined,
      };
    } catch (error) {
      console.error("Error checking video status:", error);
      return {
        status: "failed",
        progress: 0,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}

let geminiVideoService: GeminiVideoGenerationService | null = null;

export function getGeminiVideoService(): GeminiVideoGenerationService {
  if (!geminiVideoService) {
    geminiVideoService = new GeminiVideoGenerationService();
  }
  return geminiVideoService;
}
