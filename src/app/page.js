// src/pages/page.js
import PremiumHeader from '../components/PremiumHeader';
import Hero from '../components/Hero';
import Features from '../components/Features';
import Pricing from '../components/Pricing';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <main className="min-h-screen">
      <PremiumHeader />
      <Hero />
      <Features />
      <Pricing />
      <Footer />
    </main>
  );
}