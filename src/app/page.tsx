import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import TrustBento from '@/components/TrustBento';
import Statement from '@/components/Statement';
import ServicesAccordion from '@/components/ServicesAccordion';
import WorksStack from '@/components/WorksStack';
import WhyChooseUs from '@/components/WhyChooseUs';
import PrinciplesGrid from '@/components/PrinciplesGrid';
import TeamSection from '@/components/TeamSection';
import Pricing from '@/components/Pricing';
import Footer from '@/components/Footer';
import ScrollChrome from '@/components/ui/ScrollChrome';

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-70 -translate-y-24 rounded-lg bg-ink px-4 py-3 text-white transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navbar />
      <Hero />
      <main id="main">
        <TrustBento />
        <Statement />
        <ServicesAccordion />
        <WorksStack />
        <WhyChooseUs />
        <PrinciplesGrid />
        <TeamSection />
        <Pricing />
      </main>
      <Footer />
      <ScrollChrome />
    </>
  );
}
