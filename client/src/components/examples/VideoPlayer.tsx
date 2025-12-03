import { VideoPlayer } from "../VideoPlayer";

export default function VideoPlayerExample() {
  return (
    <div className="w-full max-w-3xl mx-auto p-4">
      <VideoPlayer
        videoUrl="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
        title="Generated Video Preview"
        onDownload={() => console.log("Download clicked")}
        onShare={() => console.log("Share clicked")}
        onRegenerate={() => console.log("Regenerate clicked")}
      />
    </div>
  );
}
