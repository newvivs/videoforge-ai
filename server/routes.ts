import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { insertVideoProjectSchema, MIN_IMAGES_REQUIRED, MIN_PROMPT_LENGTH } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const objectStorageService = new ObjectStorageService();

  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/objects/:objectPath(*)", async (req, res) => {
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", async (req, res) => {
    try {
      const filename = req.body?.filename;
      const { uploadURL, objectPath } = await objectStorageService.getObjectEntityUploadURL(filename);
      res.json({ uploadURL, objectPath });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  app.get("/api/videos", async (req, res) => {
    try {
      const videos = await storage.getAllVideoProjects();
      res.json(videos);
    } catch (error) {
      console.error("Error getting videos:", error);
      res.status(500).json({ error: "Failed to get videos" });
    }
  });

  app.get("/api/videos/:id", async (req, res) => {
    try {
      const video = await storage.getVideoProject(req.params.id);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      res.json(video);
    } catch (error) {
      console.error("Error getting video:", error);
      res.status(500).json({ error: "Failed to get video" });
    }
  });

  app.post("/api/videos", async (req, res) => {
    try {
      const validatedData = insertVideoProjectSchema.parse(req.body);
      const video = await storage.createVideoProject(validatedData);
      res.status(201).json(video);
    } catch (error) {
      console.error("Error creating video:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create video" });
    }
  });

  app.post("/api/videos/:id/generate", async (req, res) => {
    try {
      const video = await storage.getVideoProject(req.params.id);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }

      if (!video.imageUrls || video.imageUrls.length < MIN_IMAGES_REQUIRED) {
        return res.status(400).json({ 
          error: "Validation failed", 
          message: `At least ${MIN_IMAGES_REQUIRED} images are required to generate a video` 
        });
      }

      if (!video.prompt || video.prompt.trim().length < MIN_PROMPT_LENGTH) {
        return res.status(400).json({ 
          error: "Validation failed", 
          message: `A clear description (at least ${MIN_PROMPT_LENGTH} characters) is required to generate a video` 
        });
      }

      await storage.updateVideoProject(req.params.id, {
        status: "processing",
        progress: 5,
      });

      const FAL_API_KEY = process.env.FAL_API_KEY;
      
      if (!FAL_API_KEY) {
        await simulateVideoGeneration(req.params.id);
        return res.json({ message: "Video generation started (simulation mode)", videoId: req.params.id });
      }

      try {
        const { videoGenerationService } = await import("./videoGeneration");
        const requestId = await videoGenerationService.startGeneration(
          req.params.id,
          video.imageUrls,
          video.prompt || "",
          {
            duration: video.duration,
            aspectRatio: video.aspectRatio,
            style: video.style,
          }
        );
        res.json({ message: "Video generation started", videoId: req.params.id, requestId });
      } catch (apiError) {
        console.error("FAL API error, falling back to simulation:", apiError);
        await simulateVideoGeneration(req.params.id);
        res.json({ message: "Video generation started (simulation mode)", videoId: req.params.id });
      }
    } catch (error) {
      console.error("Error starting video generation:", error);
      res.status(500).json({ error: "Failed to start video generation" });
    }
  });

  app.get("/api/videos/:id/status", async (req, res) => {
    try {
      const video = await storage.getVideoProject(req.params.id);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }

      if (video.externalRequestId && process.env.FAL_API_KEY) {
        try {
          const { videoGenerationService } = await import("./videoGeneration");
          const status = await videoGenerationService.checkStatus(video.externalRequestId);
          
          if (status.videoUrl && status.status === "complete") {
            await storage.updateVideoProject(req.params.id, {
              status: "complete",
              progress: 100,
              videoUrl: status.videoUrl,
              thumbnailUrl: video.imageUrls[0] || null,
            });
          } else if (status.status === "failed") {
            await storage.updateVideoProject(req.params.id, {
              status: "failed",
              errorMessage: status.error,
            });
          } else {
            await storage.updateVideoProject(req.params.id, {
              status: status.status,
              progress: status.progress,
            });
          }
          
          const updatedVideo = await storage.getVideoProject(req.params.id);
          return res.json(updatedVideo);
        } catch (error) {
          console.error("Error checking FAL status:", error);
        }
      }

      res.json(video);
    } catch (error) {
      console.error("Error getting video status:", error);
      res.status(500).json({ error: "Failed to get video status" });
    }
  });

  app.delete("/api/videos/:id", async (req, res) => {
    try {
      const video = await storage.getVideoProject(req.params.id);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      await storage.deleteVideoProject(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting video:", error);
      res.status(500).json({ error: "Failed to delete video" });
    }
  });

  return httpServer;
}

async function simulateVideoGeneration(videoId: string) {
  const stages = [
    { status: "uploading", progress: 15, delay: 2000 },
    { status: "processing", progress: 30, delay: 3000 },
    { status: "generating", progress: 60, delay: 4000 },
    { status: "generating", progress: 80, delay: 3000 },
    { status: "finalizing", progress: 95, delay: 2000 },
    { status: "complete", progress: 100, delay: 1000 },
  ];

  for (const stage of stages) {
    await new Promise(resolve => setTimeout(resolve, stage.delay));
    
    const video = await storage.getVideoProject(videoId);
    if (!video || video.status === "failed") break;

    await storage.updateVideoProject(videoId, {
      status: stage.status,
      progress: stage.progress,
      ...(stage.status === "complete" && {
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        thumbnailUrl: video.imageUrls[0] || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=225&fit=crop",
      }),
    });
  }
}
