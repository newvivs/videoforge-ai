import { VideoGallery } from "../VideoGallery";
import { type VideoData } from "../VideoCard";

// todo: remove mock functionality
const mockVideos: VideoData[] = [
  {
    id: "1",
    title: "Summer Beach Highlights",
    thumbnailUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=225&fit=crop",
    videoUrl: "#",
    duration: 30,
    createdAt: new Date("2024-12-01"),
    aspectRatio: "16:9",
  },
  {
    id: "2",
    title: "Mountain Adventure",
    thumbnailUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=225&fit=crop",
    videoUrl: "#",
    duration: 45,
    createdAt: new Date("2024-11-28"),
    aspectRatio: "9:16",
  },
  {
    id: "3",
    title: "City Night Life",
    thumbnailUrl: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=400&h=225&fit=crop",
    videoUrl: "#",
    duration: 60,
    createdAt: new Date("2024-11-25"),
    aspectRatio: "1:1",
  },
];

export default function VideoGalleryExample() {
  return (
    <div className="w-full max-w-5xl mx-auto p-4">
      <VideoGallery
        videos={mockVideos}
        onPlay={(v) => console.log("Play:", v.title)}
        onDownload={(v) => console.log("Download:", v.title)}
        onDelete={(v) => console.log("Delete:", v.title)}
        onCreateNew={() => console.log("Create new")}
      />
    </div>
  );
}
