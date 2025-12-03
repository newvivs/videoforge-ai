import { useState, useCallback, useEffect, useRef } from "react";
import { useLocation } from "wouter";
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
import { useToast } from "@/hooks/use-toast";
import { createVideo, generateVideo, getVideoStatus, uploadImageToStorage } from "@/lib/api";
import type { VideoProject } from "@shared/schema";
import { MIN_IMAGES_REQUIRED, MIN_PROMPT_LENGTH } from "@shared/schema";

type GenerationStatus = "idle" | "uploading" | "processing" | "generating" | "finalizing" | "complete" | "failed";

export default function Create() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [prompt, setPrompt] = useState("");
  const [settings, setSettings] = useState<VideoSettings>({
    duration: "30",
    aspectRatio: "16:9",
    style: "cinematic",
  });
  const [generationStatus, setGenerationStatus] = useState<GenerationStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [currentProject, setCurrentProject] = useState<VideoProject | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const hasEnoughImages = images.length >= MIN_IMAGES_REQUIRED;
  const hasValidPrompt = prompt.trim().length >= MIN_PROMPT_LENGTH;
  const canGenerate = hasEnoughImages && hasValidPrompt && generationStatus === "idle" && !isUploading;

  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

  const pollStatus = useCallback(async (videoId: string) => {
    try {
      const status = await getVideoStatus(videoId);
      setCurrentProject(status);
      setProgress(status.progress);
      
      if (status.status === "complete") {
        setGenerationStatus("complete");
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
        }
        toast({
          title: "Video Ready",
          description: "Your video has been generated successfully!",
        });
      } else if (status.status === "failed") {
        setGenerationStatus("failed");
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
        }
        toast({
          title: "Generation Failed",
          description: status.errorMessage || "An error occurred during video generation.",
          variant: "destructive",
        });
      } else {
        setGenerationStatus(status.status as GenerationStatus);
      }
    } catch (error) {
      console.error("Error polling status:", error);
    }
  }, [toast]);

  const handleGenerate = async () => {
    if (!canGenerate) return;

    try {
      setIsUploading(true);
      setGenerationStatus("uploading");
      setProgress(0);

      const imageUrls: string[] = [];
      for (let i = 0; i < images.length; i++) {
        const objectPath = await uploadImageToStorage(images[i].file);
        const fullUrl = `${window.location.origin}${objectPath}`;
        imageUrls.push(fullUrl);
        setProgress(Math.round(((i + 1) / images.length) * 15));
      }

      setIsUploading(false);
      setGenerationStatus("processing");
      setProgress(20);

      const project = await createVideo({
        title: prompt.slice(0, 50) || "Untitled Video",
        prompt,
        duration: parseInt(settings.duration),
        aspectRatio: settings.aspectRatio,
        style: settings.style,
        imageUrls,
      });

      setCurrentProject(project);

      await generateVideo(project.id);

      pollIntervalRef.current = setInterval(() => pollStatus(project.id), 2000);
    } catch (error) {
      console.error("Error generating video:", error);
      setGenerationStatus("failed");
      setIsUploading(false);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate video",
        variant: "destructive",
      });
    }
  };

  const handleReset = () => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    setGenerationStatus("idle");
    setProgress(0);
    setCurrentProject(null);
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
    if (currentProject?.videoUrl) {
      window.open(currentProject.videoUrl, "_blank");
    }
  };

  const handleShare = () => {
    if (currentProject?.videoUrl) {
      navigator.clipboard.writeText(currentProject.videoUrl);
      toast({
        title: "Link Copied",
        description: "Video URL copied to clipboard!",
      });
    }
  };

  const isGenerating = generationStatus !== "idle" && generationStatus !== "complete" && generationStatus !== "failed";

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

          {currentProject?.videoUrl && generationStatus === "complete" ? (
            <div className="space-y-6">
              <VideoPlayer
                videoUrl={currentProject.videoUrl}
                title={currentProject.title}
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
              estimatedTime={Math.round((100 - progress) * 0.5)}
            />
          ) : generationStatus === "failed" ? (
            <Card className="p-6 text-center">
              <h2 className="text-xl font-semibold text-destructive">Generation Failed</h2>
              <p className="mt-2 text-muted-foreground">
                {currentProject?.errorMessage || "An error occurred during video generation."}
              </p>
              <div className="mt-6 flex justify-center gap-4">
                <Button variant="outline" onClick={handleReset}>
                  Try Again
                </Button>
                <Button variant="outline" onClick={handleStartOver}>
                  Start Over
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-8">
              <Card className="p-6">
                <h2 className="mb-4 text-lg font-semibold">1. Upload Images</h2>
                <ImageUploader
                  images={images}
                  onImagesChange={setImages}
                  maxImages={10}
                />
                {images.length > 0 && !hasEnoughImages && (
                  <p className="mt-2 text-sm text-amber-600 dark:text-amber-400" data-testid="text-image-validation">
                    Please upload at least {MIN_IMAGES_REQUIRED} images to create a video ({images.length}/{MIN_IMAGES_REQUIRED} uploaded).
                  </p>
                )}
                {hasEnoughImages && (
                  <p className="mt-2 text-sm text-green-600 dark:text-green-400" data-testid="text-image-success">
                    {images.length} images uploaded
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
                {prompt.trim().length > 0 && !hasValidPrompt && (
                  <p className="mt-2 text-sm text-amber-600 dark:text-amber-400" data-testid="text-prompt-validation">
                    Please provide a clearer description (at least {MIN_PROMPT_LENGTH} characters, currently {prompt.trim().length}).
                  </p>
                )}
                {hasValidPrompt && (
                  <p className="mt-2 text-sm text-green-600 dark:text-green-400" data-testid="text-prompt-success">
                    Description looks good!
                  </p>
                )}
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
                {isUploading ? "Uploading Images..." : "Generate Video"}
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
