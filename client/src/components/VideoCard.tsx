import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Download, Trash2, Clock, Calendar } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export interface VideoData {
  id: string;
  title: string;
  thumbnailUrl: string;
  videoUrl: string;
  duration: number;
  createdAt: Date;
  aspectRatio: string;
}

interface VideoCardProps {
  video: VideoData;
  onPlay?: (video: VideoData) => void;
  onDownload?: (video: VideoData) => void;
  onDelete?: (video: VideoData) => void;
}

export function VideoCard({ video, onPlay, onDownload, onDelete }: VideoCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  return (
    <>
      <Card
        className="group overflow-hidden transition-transform hover:scale-[1.02]"
        data-testid={`card-video-${video.id}`}
      >
        <div className="relative aspect-video bg-muted">
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              size="icon"
              className="h-12 w-12 rounded-full"
              onClick={() => onPlay?.(video)}
              data-testid={`button-play-${video.id}`}
            >
              <Play className="h-6 w-6" />
            </Button>
          </div>
          <Badge
            variant="secondary"
            className="absolute bottom-2 right-2 bg-black/60 text-white"
          >
            <Clock className="mr-1 h-3 w-3" />
            {formatDuration(video.duration)}
          </Badge>
          <Badge
            variant="secondary"
            className="absolute left-2 top-2 bg-black/60 text-white"
          >
            {video.aspectRatio}
          </Badge>
        </div>

        <div className="p-3">
          <h3
            className="mb-2 line-clamp-1 font-medium"
            data-testid={`text-video-title-${video.id}`}
          >
            {video.title}
          </h3>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {formatDate(video.createdAt)}
            </span>
            <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDownload?.(video)}
                data-testid={`button-download-${video.id}`}
              >
                <Download className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowDeleteDialog(true)}
                data-testid={`button-delete-${video.id}`}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Video</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{video.title}"? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onDelete?.(video);
                setShowDeleteDialog(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
