import { Button } from "@/components/ui/button";
import { Sparkles, Play, ArrowRight } from "lucide-react";

interface HeroSectionProps {
  onGetStarted?: () => void;
}

export function HeroSection({ onGetStarted }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />
      <div className="container relative mx-auto px-4 py-24 md:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              AI-Powered Video Creation
            </span>
          </div>

          <h1 className="font-serif text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl">
            Transform Images into{" "}
            <span className="bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
              Stunning Videos
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl">
            Create professional AI-generated videos from your photos in seconds.
            Perfect for social media, marketing, and storytelling.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              size="lg"
              onClick={onGetStarted}
              className="gap-2 rounded-full px-8"
              data-testid="button-hero-start"
            >
              <Sparkles className="h-5 w-5" />
              Start Creating Free
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="gap-2 rounded-full px-8"
              data-testid="button-hero-demo"
            >
              <Play className="h-5 w-5" />
              Watch Demo
            </Button>
          </div>

          <div className="mt-16 grid grid-cols-3 gap-8 md:gap-12">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary md:text-4xl">5-10s</div>
              <p className="mt-1 text-sm text-muted-foreground">Video Clips</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary md:text-4xl">720p</div>
              <p className="mt-1 text-sm text-muted-foreground">HD Quality</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary md:text-4xl">5+</div>
              <p className="mt-1 text-sm text-muted-foreground">Style Presets</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
