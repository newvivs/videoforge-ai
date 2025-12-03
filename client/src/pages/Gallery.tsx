import { useState } from "react";
import { useLocation } from "wouter";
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
import { Search, SlidersHorizontal, ArrowLeft } from "lucide-react";

// todo: remove mock functionality - replace with actual API data
const mockVideos: VideoData[] = [
  {
    id: "1",
    title: "Summer Beach Highlights",
    thumbnailUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=225&fit=crop",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    duration: 30,
    createdAt: new Date("2024-12-01"),
    aspectRatio: "16:9",
  },
  {
    id: "2",
    title: "Mountain Adventure",
    thumbnailUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=225&fit=crop",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    duration: 45,
    createdAt: new Date("2024-11-28"),
    aspectRatio: "9:16",
  },
  {
    id: "3",
    title: "City Night Life",
    thumbnailUrl: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=400&h=225&fit=crop",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    duration: 60,
    createdAt: new Date("2024-11-25"),
    aspectRatio: "1:1",
  },
  {
    id: "4",
    title: "Nature Documentary",
    thumbnailUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=225&fit=crop",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    duration: 30,
    createdAt: new Date("2024-11-20"),
    aspectRatio: "16:9",
  },
  {
    id: "5",
    title: "Food Photography",
    thumbnailUrl: "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=400&h=225&fit=crop",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    duration: 15,
    createdAt: new Date("2024-11-15"),
    aspectRatio: "4:5",
  },
  {
    id: "6",
    title: "Travel Vlog",
    thumbnailUrl: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=225&fit=crop",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    duration: 30,
    createdAt: new Date("2024-11-10"),
    aspectRatio: "9:16",
  },
];

export default function Gallery() {
  const [, setLocation] = useLocation();
  const [videos, setVideos] = useState<VideoData[]>(mockVideos);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedVideo, setSelectedVideo] = useState<VideoData | null>(null);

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
    // todo: implement actual download functionality
    console.log("Downloading:", video.title);
    window.open(video.videoUrl, "_blank");
  };

  const handleDelete = (video: VideoData) => {
    // todo: replace with API call
    setVideos((prev) => prev.filter((v) => v.id !== video.id));
    console.log("Deleted:", video.title);
  };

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

          <VideoGallery
            videos={filteredVideos}
            onPlay={handlePlay}
            onDownload={handleDownload}
            onDelete={handleDelete}
            onCreateNew={() => setLocation("/create")}
          />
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
              onShare={() => console.log("Share:", selectedVideo.title)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
