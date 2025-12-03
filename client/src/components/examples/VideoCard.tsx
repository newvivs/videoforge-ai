import { VideoCard, type VideoData } from "../VideoCard";

// todo: remove mock functionality
const mockVideo: VideoData = {
  id: "1",
  title: "Summer Vacation Highlights",
  thumbnailUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=225&fit=crop",
  videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  duration: 30,
  createdAt: new Date("2024-12-01"),
  aspectRatio: "16:9",
};

export default function VideoCardExample() {
  return (
    <div className="w-full max-w-sm mx-auto p-4">
      <VideoCard
        video={mockVideo}
        onPlay={(v) => console.log("Play:", v.title)}
        onDownload={(v) => console.log("Download:", v.title)}
        onDelete={(v) => console.log("Delete:", v.title)}
      />
    </div>
  );
}
