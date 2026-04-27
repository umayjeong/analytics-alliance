import Hero from "@/components/home/Hero";
import MissionSection from "@/components/home/MissionSection";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import CommentaryPreview from "@/components/home/CommentaryPreview";
import CTAStrip from "@/components/home/CTAStrip";

export default function Home() {
  return (
    <>
      <Hero />
      <MissionSection />
      <WhyChooseUs />
      <CommentaryPreview />
      <CTAStrip />
    </>
  );
}
