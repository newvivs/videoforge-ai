import { Video, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";
import { Link, useLocation } from "wouter";

interface HeaderProps {
  onCreateClick?: () => void;
}

export function Header({ onCreateClick }: HeaderProps) {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4">
        <Link href="/" data-testid="link-home">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
              <Video className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-serif text-xl font-bold tracking-tight">
              VideoForge AI
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/">
            <span
              className={`text-sm font-medium transition-colors cursor-pointer ${
                location === "/" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="link-nav-home"
            >
              Home
            </span>
          </Link>
          <Link href="/create">
            <span
              className={`text-sm font-medium transition-colors cursor-pointer ${
                location === "/create" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="link-nav-create"
            >
              Create
            </span>
          </Link>
          <Link href="/gallery">
            <span
              className={`text-sm font-medium transition-colors cursor-pointer ${
                location === "/gallery" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="link-nav-gallery"
            >
              Gallery
            </span>
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            onClick={onCreateClick}
            className="gap-2"
            data-testid="button-create-video"
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">Create Video</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
