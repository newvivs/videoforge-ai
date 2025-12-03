import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Loader2, CheckCircle2, Sparkles } from "lucide-react";

interface GenerationProgressProps {
  progress: number;
  status: "uploading" | "processing" | "generating" | "finalizing" | "complete";
  estimatedTime?: number;
}

const statusMessages: Record<GenerationProgressProps["status"], string> = {
  uploading: "Uploading your images...",
  processing: "Processing and analyzing images...",
  generating: "AI is creating your video...",
  finalizing: "Adding finishing touches...",
  complete: "Your video is ready!",
};

const statusIcons: Record<GenerationProgressProps["status"], React.ReactNode> = {
  uploading: <Loader2 className="h-5 w-5 animate-spin text-primary" />,
  processing: <Loader2 className="h-5 w-5 animate-spin text-primary" />,
  generating: <Sparkles className="h-5 w-5 animate-pulse text-primary" />,
  finalizing: <Loader2 className="h-5 w-5 animate-spin text-primary" />,
  complete: <CheckCircle2 className="h-5 w-5 text-green-500" />,
};

export function GenerationProgress({
  progress,
  status,
  estimatedTime,
}: GenerationProgressProps) {
  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {statusIcons[status]}
            <span className="font-medium" data-testid="text-generation-status">
              {statusMessages[status]}
            </span>
          </div>
          <span className="text-sm font-medium text-muted-foreground" data-testid="text-progress-percent">
            {Math.round(progress)}%
          </span>
        </div>

        <Progress value={progress} className="h-2" data-testid="progress-bar" />

        {estimatedTime && status !== "complete" && (
          <p className="text-center text-sm text-muted-foreground" data-testid="text-estimated-time">
            Estimated time remaining: {estimatedTime} seconds
          </p>
        )}

        {status === "complete" && (
          <p className="text-center text-sm text-green-600 dark:text-green-400">
            Generation complete! Your video is ready to preview.
          </p>
        )}
      </div>
    </Card>
  );
}
