import { db } from "./db";
import { videoProjects } from "@shared/schema";
import { eq } from "drizzle-orm";

const FAL_API_KEY = process.env.FAL_API_KEY;
const FAL_API_URL = "https://queue.fal.run";

interface FalQueueResponse {
  request_id: string;
  status: string;
}

interface FalStatusResponse {
  status: "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
  logs?: Array<{ message: string }>;
  response_url?: string;
}

interface FalVideoResult {
  video: {
    url: string;
    content_type: string;
    file_name: string;
    file_size: number;
  };
}

export class VideoGenerationService {
  private apiKey: string;

  constructor() {
    if (!FAL_API_KEY) {
      throw new Error("FAL_API_KEY is not set. Please add your FAL.ai API key to secrets.");
    }
    this.apiKey = FAL_API_KEY;
  }

  async startGeneration(projectId: string, imageUrls: string[], prompt: string, settings: {
    duration: number;
    aspectRatio: string;
    style: string;
  }): Promise<string> {
    const firstImageUrl = imageUrls[0];
    
    const aspectRatioMap: Record<string, string> = {
      "16:9": "16:9",
      "9:16": "9:16",
      "1:1": "1:1",
      "4:5": "4:3",
    };

    const stylePrompts: Record<string, string> = {
      cinematic: "cinematic, professional, smooth camera movements, dramatic lighting",
      dynamic: "dynamic motion, energetic transitions, fast-paced",
      smooth: "smooth, calm, gentle transitions, relaxing",
      energetic: "high energy, vibrant, exciting movements",
      minimal: "minimalist, clean, simple transitions",
    };

    const fullPrompt = `${prompt || "Create a beautiful video from this image"}. Style: ${stylePrompts[settings.style] || stylePrompts.cinematic}`;

    try {
      const response = await fetch(`${FAL_API_URL}/fal-ai/kling-video/v1.6/pro/image-to-video`, {
        method: "POST",
        headers: {
          "Authorization": `Key ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: fullPrompt,
          image_url: firstImageUrl,
          duration: settings.duration <= 10 ? "5" : "10",
          aspect_ratio: aspectRatioMap[settings.aspectRatio] || "16:9",
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("FAL API error:", errorText);
        throw new Error(`FAL API error: ${response.status} ${errorText}`);
      }

      const data: FalQueueResponse = await response.json();
      
      await db.update(videoProjects)
        .set({
          externalRequestId: data.request_id,
          status: "processing",
          progress: 10,
          updatedAt: new Date(),
        })
        .where(eq(videoProjects.id, projectId));

      return data.request_id;
    } catch (error) {
      console.error("Error starting video generation:", error);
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

  async checkStatus(requestId: string): Promise<{
    status: string;
    progress: number;
    videoUrl?: string;
    error?: string;
  }> {
    try {
      const response = await fetch(`${FAL_API_URL}/fal-ai/kling-video/v1.6/pro/image-to-video/requests/${requestId}/status`, {
        headers: {
          "Authorization": `Key ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error(`FAL status check failed: ${response.status}`);
      }

      const data: FalStatusResponse = await response.json();

      const statusMap: Record<string, { status: string; progress: number }> = {
        "IN_QUEUE": { status: "processing", progress: 20 },
        "IN_PROGRESS": { status: "generating", progress: 50 },
        "COMPLETED": { status: "complete", progress: 100 },
        "FAILED": { status: "failed", progress: 0 },
      };

      const mapped = statusMap[data.status] || { status: "processing", progress: 30 };

      if (data.status === "COMPLETED" && data.response_url) {
        const resultResponse = await fetch(data.response_url, {
          headers: {
            "Authorization": `Key ${this.apiKey}`,
          },
        });
        
        if (resultResponse.ok) {
          const result: FalVideoResult = await resultResponse.json();
          return {
            ...mapped,
            videoUrl: result.video?.url,
          };
        }
      }

      return mapped;
    } catch (error) {
      console.error("Error checking video status:", error);
      return {
        status: "failed",
        progress: 0,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async getResult(requestId: string): Promise<FalVideoResult | null> {
    try {
      const response = await fetch(`${FAL_API_URL}/fal-ai/kling-video/v1.6/pro/image-to-video/requests/${requestId}`, {
        headers: {
          "Authorization": `Key ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error("Error getting video result:", error);
      return null;
    }
  }
}

export const videoGenerationService = new VideoGenerationService();
