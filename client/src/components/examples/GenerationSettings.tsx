import { useState } from "react";
import { GenerationSettings, type VideoSettings } from "../GenerationSettings";

export default function GenerationSettingsExample() {
  const [settings, setSettings] = useState<VideoSettings>({
    duration: "30",
    aspectRatio: "16:9",
    style: "cinematic",
  });
  
  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <GenerationSettings settings={settings} onSettingsChange={setSettings} />
    </div>
  );
}
