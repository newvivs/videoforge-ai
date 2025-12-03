import { useLocation } from "wouter";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { FeaturesSection } from "@/components/FeaturesSection";
import { HowItWorks } from "@/components/HowItWorks";
import { Footer } from "@/components/Footer";

export default function Home() {
  const [, setLocation] = useLocation();

  const handleGetStarted = () => {
    setLocation("/create");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onCreateClick={handleGetStarted} />
      <main>
        <HeroSection onGetStarted={handleGetStarted} />
        <FeaturesSection />
        <HowItWorks />
      </main>
      <Footer />
    </div>
  );
}
