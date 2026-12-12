import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

interface InfoPlaceholderPageProps {
  title: string;
  subtitle: string;
}

export const InfoPlaceholderPage: React.FC<InfoPlaceholderPageProps> = ({ title, subtitle }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-slate-100 transition-colors duration-200">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 pt-24 pb-16 hero-glow-light dark:hero-glow-dark">
        <div className="w-full max-w-xl rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF]/95 dark:border-white/10 dark:bg-[#111111]/95 p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#0A0A0A] dark:text-white">{title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{subtitle}</p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-[#F1F5F9] dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-slate-200 dark:hover:bg-[#FFFFFF]/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to MentoAi Home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};
