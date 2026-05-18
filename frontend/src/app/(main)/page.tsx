// app/page.tsx
import Navbar from "@/components/common/Navbar";
import HeroSection from "@/components/home/HeroSection";
import FocusAreas from "@/components/home/FocusAreas";
import MissionSection from "@/components/home/MissionSection";
import ServiceSection from "@/components/home/ServiceSection";

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden">
      <HeroSection />
      <FocusAreas />
      <MissionSection />
      <ServiceSection />
    </main>
  );
}
