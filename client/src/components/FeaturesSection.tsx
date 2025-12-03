import { Card } from "@/components/ui/card";
import { Upload, Wand2, Download, Zap, Palette, Share2 } from "lucide-react";

const features = [
  {
    icon: Upload,
    title: "Easy Upload",
    description: "Drag and drop up to 10 images. We support JPG, PNG, WebP, and GIF formats.",
  },
  {
    icon: Wand2,
    title: "AI Magic",
    description: "Our AI analyzes your images and creates smooth, professional transitions.",
  },
  {
    icon: Zap,
    title: "Fast Generation",
    description: "Get your video in under a minute. No complex editing required.",
  },
  {
    icon: Palette,
    title: "Style Presets",
    description: "Choose from cinematic, dynamic, smooth, energetic, or minimal styles.",
  },
  {
    icon: Share2,
    title: "Social Ready",
    description: "Export in 16:9, 9:16, 1:1, or 4:5 aspect ratios for any platform.",
  },
  {
    icon: Download,
    title: "HD Download",
    description: "Download your videos in high quality MP4 format, ready to share.",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-24 md:py-32">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-bold md:text-4xl">
            Everything You Need
          </h2>
          <p className="mt-4 text-muted-foreground">
            Create stunning videos with powerful yet simple tools.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="group p-6 transition-colors hover:border-primary/50"
              data-testid={`card-feature-${index}`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
