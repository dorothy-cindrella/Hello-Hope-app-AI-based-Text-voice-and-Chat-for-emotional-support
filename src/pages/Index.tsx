import { PageWrapper } from "@/components/layout/PageWrapper";
import { HeroSection } from "@/components/home/HeroSection";
import { DailyMotivation } from "@/components/home/DailyMotivation";

const Index = () => {
  return (
    <PageWrapper>
      <HeroSection />
      <DailyMotivation />
    </PageWrapper>
  );
};

export default Index;
