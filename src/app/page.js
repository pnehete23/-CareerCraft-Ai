// src/pages/page.js
import Header from '../components/Header';
import Hero from '../components/Hero';
import Features from '../components/Features';
import Pricing from '../components/Pricing';
import Footer from '../components/Footer';
import ClientOnly from '../components/ClientOnly';

export default function Home() {
  return (
    <main className="min-h-screen">
      <ClientOnly>
        <Header />
        
        {/* Light sections */}
        <div className="bg-gradient-to-br from-purple-50 via-white to-pink-50">
          <Hero />
          <Features />
        </div>
        
        {/* Ultra smooth transition to dark */}
        <div className="h-48 smooth-gradient" style={{
          background: 'linear-gradient(to bottom, rgb(253 242 248), rgb(196 181 253), rgb(129 140 248), rgb(71 85 105), rgb(15 23 42))'
        }}></div>
        
        {/* Dark aurora section */}
        <Pricing />
        
        {/* Ultra smooth transition back to light */}
        <div className="h-48 smooth-gradient" style={{
          background: 'linear-gradient(to bottom, rgb(15 23 42), rgb(71 85 105), rgb(129 140 248), rgb(196 181 253), rgb(253 242 248))'
        }}></div>
        
        {/* Baby pink footer */}
        <Footer />
      </ClientOnly>
    </main>
  );
}