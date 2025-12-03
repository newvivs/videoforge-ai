import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { VideoGallery } from "@/components/VideoGallery";
import { VideoPlayer } from "@/components/VideoPlayer";
import { type VideoData } from "@/components/VideoCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, SlidersHorizontal, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getVideos, deleteVideo } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import type { VideoProject } from "@shared/schema";

function mapProjectToVideoData(project: VideoProject): VideoData {
  return {
    id: project.id,
    title: project.title,
    thumbnailUrl: project.thumbnailUrl || project.imageUrls[0] || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=225&fit=crop",
    videoUrl: project.videoUrl || "",
    duration: project.duration,
    createdAt: new Date(project.createdAt),
    aspectRatio: project.aspectRatio,
  };
}

export default function Gallery() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedVideo, setSelectedVideo] = useState<VideoData | null>(null);

  const { data: projects, isLoading, error } = useQuery<VideoProject[]>({
    queryKey: ["/api/videos"],
  });

  const deleteMutation = useMutation({
    mutationFn: deleteVideo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/videos"] });
      toast({
        title: "Video Deleted",
        description: "The video has been removed from your gallery.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete video",
        variant: "destructive",
      });
    },
  });

  const videos: VideoData[] = (projects || [])
    .filter((project) => project.status === "complete" && project.videoUrl)
    .map(mapProjectToVideoData);

  const filteredVideos = videos
    .filter((video) =>
      video.title.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "newest") {
        return b.createdAt.getTime() - a.createdAt.getTime();
      } else if (sortBy === "oldest") {
        return a.createdAt.getTime() - b.createdAt.getTime();
      } else if (sortBy === "duration") {
        return b.duration - a.duration;
      }
      return 0;
    });

  const handlePlay = (video: VideoData) => {
    setSelectedVideo(video);
  };

  const handleDownload = (video: VideoData) => {
    if (video.videoUrl) {
      window.open(video.videoUrl, "_blank");
    }
  };

  const handleDelete = (video: VideoData) => {
    deleteMutation.mutate(video.id);
  };

  if (error) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header onCreateClick={() => setLocation("/create")} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-destructive">Error loading videos</h2>
            <p className="mt-2 text-muted-foreground">Please try again later.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header onCreateClick={() => setLocation("/create")} />

      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <Button
              variant="ghost"
              onClick={() => setLocation("/")}
              className="mb-4 gap-2"
              data-testid="button-back-home"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
            <h1 className="font-serif text-3xl font-bold md:text-4xl">
              Your Videos
            </h1>
            <p className="mt-2 text-muted-foreground">
              Browse and manage all your AI-generated videos.
            </p>
          </div>

          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search videos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-videos"
              />
            </div>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40" data-testid="select-sort">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="duration">Longest Duration</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-video rounded-lg" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <VideoGallery
              videos={filteredVideos}
              onPlay={handlePlay}
              onDownload={handleDownload}
              onDelete={handleDelete}
              onCreateNew={() => setLocation("/create")}
            />
          )}
        </div>
      </main>

      <Footer />

      <Dialog open={!!selectedVideo} onOpenChange={() => setSelectedVideo(null)}>
        <DialogContent className="max-w-4xl p-0">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle>{selectedVideo?.title}</DialogTitle>
          </DialogHeader>
          {selectedVideo && (
            <VideoPlayer
              videoUrl={selectedVideo.videoUrl}
              onDownload={() => handleDownload(selectedVideo)}
              onShare={() => {
                navigator.clipboard.writeText(selectedVideo.videoUrl);
                toast({
                  title: "Link Copied",
                  description: "Video URL copied to clipboard!",
                });
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
