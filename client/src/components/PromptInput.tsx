import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function PromptInput({ value, onChange, disabled }: PromptInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="prompt" className="text-sm font-medium">
        Describe your video
      </Label>
      <Textarea
        id="prompt"
        placeholder="E.g., A cinematic slideshow with smooth transitions, gentle zoom effects, and a warm color grade. The video should feel inspiring and professional..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="min-h-24 resize-none text-base"
        data-testid="input-prompt"
      />
      <p className="text-xs text-muted-foreground">
        Describe the style, mood, transitions, and any specific effects you want in your video.
      </p>
    </div>
  );
}
