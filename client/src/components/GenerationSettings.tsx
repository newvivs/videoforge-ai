import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Clock, Maximize, Wand2 } from "lucide-react";

export interface VideoSettings {
  duration: string;
  aspectRatio: string;
  style: string;
}

interface GenerationSettingsProps {
  settings: VideoSettings;
  onSettingsChange: (settings: VideoSettings) => void;
  disabled?: boolean;
}

export function GenerationSettings({
  settings,
  onSettingsChange,
  disabled,
}: GenerationSettingsProps) {
  const updateSetting = <K extends keyof VideoSettings>(
    key: K,
    value: VideoSettings[K]
  ) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <Card className="p-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <Clock className="h-4 w-4 text-muted-foreground" />
            Duration
          </Label>
          <Select
            value={settings.duration}
            onValueChange={(value) => updateSetting("duration", value)}
            disabled={disabled}
          >
            <SelectTrigger data-testid="select-duration">
              <SelectValue placeholder="Select duration" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15">15 seconds</SelectItem>
              <SelectItem value="30">30 seconds</SelectItem>
              <SelectItem value="60">60 seconds</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <Maximize className="h-4 w-4 text-muted-foreground" />
            Aspect Ratio
          </Label>
          <Select
            value={settings.aspectRatio}
            onValueChange={(value) => updateSetting("aspectRatio", value)}
            disabled={disabled}
          >
            <SelectTrigger data-testid="select-aspect-ratio">
              <SelectValue placeholder="Select ratio" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="16:9">16:9 (YouTube)</SelectItem>
              <SelectItem value="9:16">9:16 (TikTok/Reels)</SelectItem>
              <SelectItem value="1:1">1:1 (Instagram)</SelectItem>
              <SelectItem value="4:5">4:5 (Instagram Post)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <Wand2 className="h-4 w-4 text-muted-foreground" />
            Style Preset
          </Label>
          <Select
            value={settings.style}
            onValueChange={(value) => updateSetting("style", value)}
            disabled={disabled}
          >
            <SelectTrigger data-testid="select-style">
              <SelectValue placeholder="Select style" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cinematic">Cinematic</SelectItem>
              <SelectItem value="dynamic">Dynamic</SelectItem>
              <SelectItem value="smooth">Smooth & Calm</SelectItem>
              <SelectItem value="energetic">Energetic</SelectItem>
              <SelectItem value="minimal">Minimal</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </Card>
  );
}
