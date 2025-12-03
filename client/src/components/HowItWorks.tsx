import { Upload, Sparkles, Download } from "lucide-react";

const steps = [
  {
    icon: Upload,
    step: "01",
    title: "Upload Your Images",
    description: "Select 2-10 images that you want to transform into a video. Drag and drop or browse to upload.",
  },
  {
    icon: Sparkles,
    step: "02",
    title: "Customize & Generate",
    description: "Choose your style preset, aspect ratio, and duration. Add a description to guide the AI.",
  },
  {
    icon: Download,
    step: "03",
    title: "Download & Share",
    description: "Preview your video, make adjustments if needed, then download and share on any platform.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-muted/30 py-24 md:py-32">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-bold md:text-4xl">
            How It Works
          </h2>
          <p className="mt-4 text-muted-foreground">
            Create your first video in three simple steps.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative text-center"
              data-testid={`step-${index + 1}`}
            >
              {index < steps.length - 1 && (
                <div className="absolute left-1/2 top-12 hidden h-0.5 w-full bg-gradient-to-r from-primary/50 to-primary/10 md:block" />
              )}
              <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
                <step.icon className="h-10 w-10 text-primary" />
                <div className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {step.step}
                </div>
              </div>
              <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
              <p className="mt-3 text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
