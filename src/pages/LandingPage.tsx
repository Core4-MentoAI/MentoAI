import React from 'react';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { FeaturesSection } from '../components/FeaturesSection';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { WhySkillBridgeSection } from '../components/WhySkillBridgeSection';
import { FinalCtaSection } from '../components/FinalCtaSection';
import { Footer } from '../components/Footer';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-slate-100 overflow-x-hidden transition-colors duration-200">
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <WhySkillBridgeSection />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
};
