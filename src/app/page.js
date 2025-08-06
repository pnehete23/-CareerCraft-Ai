// src/pages/page.js
import Header from '../components/Header';
import Hero from '../components/Hero';
import Features from '../components/Features';
import Pricing from '../components/Pricing';
import Footer from '../components/Footer';
import ClientOnly from '../components/ClientOnly';

export default function Home() {
  return (
    <main className="min-h-screen bg-black">
      <ClientOnly>
        <Header />
        
        {/* Pure black background throughout */}
        <div className="bg-black">
          <Hero />
          <Features />
        </div>
        
        {/* Seamless black continuation */}
        <Pricing />
        
        {/* Keep footer unchanged */}
        <Footer />
      </ClientOnly>
    </main>
  );
}