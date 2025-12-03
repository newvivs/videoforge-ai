import { useState, useCallback } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ImageUploader, type UploadedImage } from "@/components/ImageUploader";
import { PromptInput } from "@/components/PromptInput";
import { GenerationSettings, type VideoSettings } from "@/components/GenerationSettings";
import { GenerationProgress } from "@/components/GenerationProgress";
import { VideoPlayer } from "@/components/VideoPlayer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, ArrowLeft, RotateCcw } from "lucide-react";
import { useLocation } from "wouter";

type GenerationStatus = "idle" | "uploading" | "processing" | "generating" | "finalizing" | "complete";

export default function Create() {
  const [, setLocation] = useLocation();
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [prompt, setPrompt] = useState("");
  const [settings, setSettings] = useState<VideoSettings>({
    duration: "30",
    aspectRatio: "16:9",
    style: "cinematic",
  });
  const [generationStatus, setGenerationStatus] = useState<GenerationStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

  const canGenerate = images.length >= 2 && generationStatus === "idle";

  const simulateGeneration = useCallback(() => {
    setGenerationStatus("uploading");
    setProgress(0);
    setGeneratedVideoUrl(null);

    // todo: remove mock functionality - replace with actual API call
    const stages: { status: GenerationStatus; targetProgress: number }[] = [
      { status: "uploading", targetProgress: 15 },
      { status: "processing", targetProgress: 30 },
      { status: "generating", targetProgress: 80 },
      { status: "finalizing", targetProgress: 100 },
    ];

    let currentStageIndex = 0;

    const interval = setInterval(() => {
      setProgress((prev) => {
        const currentStage = stages[currentStageIndex];
        const nextProgress = prev + 2;

        if (nextProgress >= currentStage.targetProgress) {
          if (currentStageIndex < stages.length - 1) {
            currentStageIndex++;
            setGenerationStatus(stages[currentStageIndex].status);
          } else {
            clearInterval(interval);
            setGenerationStatus("complete");
            // todo: remove mock functionality - use actual video URL from API
            setGeneratedVideoUrl(
              "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
            );
            return 100;
          }
        }

        return nextProgress;
      });
    }, 100);
  }, []);

  const handleGenerate = () => {
    if (!canGenerate) return;
    simulateGeneration();
  };

  const handleReset = () => {
    setGenerationStatus("idle");
    setProgress(0);
    setGeneratedVideoUrl(null);
  };

  const handleStartOver = () => {
    handleReset();
    setImages([]);
    setPrompt("");
    setSettings({
      duration: "30",
      aspectRatio: "16:9",
      style: "cinematic",
    });
  };

  const handleDownload = () => {
    if (generatedVideoUrl) {
      // todo: implement actual download functionality
      console.log("Downloading video:", generatedVideoUrl);
      window.open(generatedVideoUrl, "_blank");
    }
  };

  const handleShare = () => {
    // todo: implement share functionality
    console.log("Share video");
  };

  const isGenerating = generationStatus !== "idle" && generationStatus !== "complete";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header onCreateClick={() => setLocation("/create")} />

      <main className="flex-1">
        <div className="container mx-auto max-w-4xl px-4 py-8">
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
              Create Your Video
            </h1>
            <p className="mt-2 text-muted-foreground">
              Upload your images and let AI transform them into a stunning video.
            </p>
          </div>

          {generatedVideoUrl && generationStatus === "complete" ? (
            <div className="space-y-6">
              <VideoPlayer
                videoUrl={generatedVideoUrl}
                title="Your Generated Video"
                onDownload={handleDownload}
                onShare={handleShare}
                onRegenerate={handleReset}
              />
              <div className="flex justify-center gap-4">
                <Button
                  variant="outline"
                  onClick={handleStartOver}
                  className="gap-2"
                  data-testid="button-start-over"
                >
                  <RotateCcw className="h-4 w-4" />
                  Start Over
                </Button>
                <Button
                  onClick={() => setLocation("/gallery")}
                  data-testid="button-view-gallery"
                >
                  View Gallery
                </Button>
              </div>
            </div>
          ) : isGenerating ? (
            <GenerationProgress
              progress={progress}
              status={generationStatus as "uploading" | "processing" | "generating" | "finalizing"}
              estimatedTime={Math.round((100 - progress) * 0.3)}
            />
          ) : (
            <div className="space-y-8">
              <Card className="p-6">
                <h2 className="mb-4 text-lg font-semibold">1. Upload Images</h2>
                <ImageUploader
                  images={images}
                  onImagesChange={setImages}
                  maxImages={10}
                />
                {images.length > 0 && images.length < 2 && (
                  <p className="mt-2 text-sm text-amber-600 dark:text-amber-400">
                    Please upload at least 2 images to create a video.
                  </p>
                )}
              </Card>

              <Card className="p-6">
                <h2 className="mb-4 text-lg font-semibold">2. Describe Your Video</h2>
                <PromptInput
                  value={prompt}
                  onChange={setPrompt}
                  disabled={isGenerating}
                />
              </Card>

              <div>
                <h2 className="mb-4 text-lg font-semibold">3. Video Settings</h2>
                <GenerationSettings
                  settings={settings}
                  onSettingsChange={setSettings}
                  disabled={isGenerating}
                />
              </div>

              <Button
                size="lg"
                className="w-full gap-2"
                onClick={handleGenerate}
                disabled={!canGenerate}
                data-testid="button-generate-video"
              >
                <Sparkles className="h-5 w-5" />
                Generate Video
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
