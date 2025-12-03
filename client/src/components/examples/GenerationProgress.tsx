import { useState, useEffect } from "react";
import { GenerationProgress } from "../GenerationProgress";

export default function GenerationProgressExample() {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"uploading" | "processing" | "generating" | "finalizing" | "complete">("uploading");

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 2;
        if (next >= 100) {
          setStatus("complete");
          clearInterval(interval);
          return 100;
        }
        if (next >= 80) setStatus("finalizing");
        else if (next >= 30) setStatus("generating");
        else if (next >= 15) setStatus("processing");
        return next;
      });
    }, 200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <GenerationProgress
        progress={progress}
        status={status}
        estimatedTime={status !== "complete" ? Math.round((100 - progress) * 0.5) : undefined}
      />
    </div>
  );
}
