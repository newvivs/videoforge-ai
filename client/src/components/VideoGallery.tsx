import { VideoCard, type VideoData } from "./VideoCard";
import { Card } from "@/components/ui/card";
import { Video, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VideoGalleryProps {
  videos: VideoData[];
  onPlay?: (video: VideoData) => void;
  onDownload?: (video: VideoData) => void;
  onDelete?: (video: VideoData) => void;
  onCreateNew?: () => void;
}

export function VideoGallery({
  videos,
  onPlay,
  onDownload,
  onDelete,
  onCreateNew,
}: VideoGalleryProps) {
  if (videos.length === 0) {
    return (
      <Card className="flex min-h-96 flex-col items-center justify-center p-8">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <Video className="h-10 w-10 text-muted-foreground" />
        </div>
        <h3 className="mt-4 text-xl font-semibold">No videos yet</h3>
        <p className="mt-2 text-center text-muted-foreground">
          Create your first AI-generated video by uploading some images.
        </p>
        {onCreateNew && (
          <Button onClick={onCreateNew} className="mt-6 gap-2" data-testid="button-create-first-video">
            <Plus className="h-4 w-4" />
            Create Your First Video
          </Button>
        )}
      </Card>
    );
  }

  return (
    <div
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      data-testid="grid-video-gallery"
    >
      {videos.map((video) => (
        <VideoCard
          key={video.id}
          video={video}
          onPlay={onPlay}
          onDownload={onDownload}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
