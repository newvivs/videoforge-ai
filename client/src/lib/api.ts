import { apiRequest } from "./queryClient";
import type { VideoProject, InsertVideoProject } from "@shared/schema";

export async function getUploadUrl(filename?: string): Promise<{ uploadURL: string; objectPath: string }> {
  const response = await apiRequest("POST", "/api/objects/upload", { filename });
  return response.json();
}

export async function getVideos(): Promise<VideoProject[]> {
  const response = await fetch("/api/videos");
  if (!response.ok) {
    throw new Error("Failed to fetch videos");
  }
  return response.json();
}

export async function getVideo(id: string): Promise<VideoProject> {
  const response = await fetch(`/api/videos/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch video");
  }
  return response.json();
}

export async function createVideo(data: InsertVideoProject): Promise<VideoProject> {
  const response = await apiRequest("POST", "/api/videos", data);
  return response.json();
}

export async function generateVideo(id: string): Promise<{ message: string; videoId: string }> {
  const response = await apiRequest("POST", `/api/videos/${id}/generate`);
  return response.json();
}

export async function getVideoStatus(id: string): Promise<VideoProject> {
  const response = await fetch(`/api/videos/${id}/status`);
  if (!response.ok) {
    throw new Error("Failed to fetch video status");
  }
  return response.json();
}

export async function deleteVideo(id: string): Promise<void> {
  const response = await apiRequest("DELETE", `/api/videos/${id}`);
  if (!response.ok) {
    throw new Error("Failed to delete video");
  }
}

export async function uploadImageToStorage(file: File): Promise<string> {
  const { uploadURL, objectPath } = await getUploadUrl(file.name);
  
  const uploadResponse = await fetch(uploadURL, {
    method: "PUT",
    body: file,
    headers: {
      "Content-Type": file.type,
    },
  });

  if (!uploadResponse.ok) {
    throw new Error("Failed to upload image");
  }

  return objectPath;
}
