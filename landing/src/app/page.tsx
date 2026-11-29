import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProblemStory } from "@/components/sections/ProblemStory";
import { FeatureShowcase } from "@/components/sections/FeatureShowcase";
import { ManagementView } from "@/components/sections/ManagementView";
import { ROICalculator } from "@/components/sections/ROICalculator";
import { CTASection } from "@/components/sections/CTASection";
import { Footer } from "@/components/sections/Footer";
import { GlobalStatusBar } from "@/components/ui/GlobalStatusBar";

export const metadata = {
  title: "GetCentrix | Revoluce v řízení stavenišť",
  description: "Inteligentní systém pro dispečery, který řídí subdodavatele v reálném čase. Eliminujte zpoždění a kolize s Centrix.",
};

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-[#09090b] font-sans selection:bg-accent selection:text-white antialiased pb-12">
      <Navbar />
      <HeroSection />
      <ProblemStory />
      <FeatureShowcase />
      <ManagementView />
      <ROICalculator />
      <CTASection />
      <Footer />
      <GlobalStatusBar />
    </main>
  );
}
