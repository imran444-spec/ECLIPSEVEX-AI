import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Code, 
  Palette, 
  Layout, 
  Cpu, 
  CheckCircle2, 
  Star, 
  Menu, 
  X, 
  ChevronRight, 
  Layers, 
  Terminal, 
  Zap, 
  Send,
  Github,
  Twitter,
  Linkedin,
  Dribbble
} from 'lucide-react';

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (formData.name && formData.email) {
      setFormSubmitted(true);
      setFormData({ name: '', email: '', message: '' });
      setTimeout(() => setFormSubmitted(false), 5000);
    }
  };

  const projects = [
    {
      id: 1,
      title: 'Quantum Nexus',
      category: 'branding',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      description: 'Next-gen brand identity and immersive 3D web experience for a quantum computing startup.'
    },
    {
      id: 2,
      title: 'CyberPulse Dashboard',
      category: 'web',
      image: 'https://images.unsplash.com/photo-[REDACTED:us_phone]-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
      description: 'Ultra-fast financial analytics dashboard featuring real-time neon data visualizations.'
    },
    {
      id: 3,
      title: 'Aura Mobile App',
      category: 'mobile',
      image: 'https://images.unsplash.com/photo-1616469829941-c7200edec809?auto=format&fit=crop&w=800&q=80',
      description: 'Minimalist meditation and bio-rhythm tracker with haptic feedback and glowing UI.'
    },
    {
      id: 4,
      title: 'Vortex E-Commerce',
      category: 'web',
      image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
      description: 'High-conversion headless storefront with lightning-fast transitions and dark mode.'
    },
    {
      id: 5,
      title: 'Neon Horizon',
      category: '3d',
      image: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=800&q=80',
      description: 'WebGL interactive world showcase for an electronic music festival.'
    },
    {
      id: 6,
      title: 'Synthetix AI',
      category: 'branding',
      image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80',
      description: 'Complete visual identity system for an enterprise artificial intelligence platform.'
    }
  ];

  const filteredProjects = activeTab === 'all' 
    ? projects 
    : projects.filter(p => p.category === activeTab);

  return (
    <div className="min-h-screen bg-[#05050A] text-slate-100 selection:bg-cyan-500 selection:text-black font-sans antialiased overflow-x-hidden relative">
      
      {/* Glowing background ambient lights */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-fuchsia-600/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 left-1/3 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none -z-10" />

      {/* Navigation */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#05050A]/80 backdrop-blur-md border-b border-cyan-500/20 shadow-lg shadow-cyan-950/20' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-cyan-500/30 group-hover:scale-105 transition-transform">
              <Zap className="w-5 h-5 text-black fill-black" />
            </div>
            <span className="text-xl font-bold tracking-wider bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent">
              NEXUS<span className="text-fuchsia-500">.</span>STUDIO
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#services" className="hover:text-cyan-400 transition-colors">Services</a>
            <a href="#work" className="hover:text-cyan-400 transition-colors">Work</a>
            <a href="#process" className="hover:text-cyan-400 transition-colors">Process</a>
            <a href="#testimonials" className="hover:text-cyan-400 transition-colors">Testimonials</a>
            <a href="#contact" className="hover:text-cyan-400 transition-colors">Contact</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <a 
              href="#contact" 
              className="relative group px-5 py-2.5 rounded-xl font-semibold text-sm overflow-hidden border border-cyan-500/40 text-cyan-300 transition-all duration-300 hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-fuchsia-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="relative flex items-center gap-2">
                Let's Talk <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </a>
          </div>

          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 right-0 bg-[#05050A]/95 backdrop-blur-xl border-b border-cyan-500/20 p-6 flex flex-col gap-4 shadow-2xl">
            <a href="#services" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-slate-200 hover:text-cyan-400">Services</a>
            <a href="#work" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-slate-200 hover:text-cyan-400">Work</a>
            <a href="#process" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-slate-200 hover:text-cyan-400">Process</a>
            <a href="#testimonials" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-slate-200 hover:text-cyan-400">Testimonials</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium text-slate-200 hover:text-cyan-400">Contact</a>
            <a 
              href="#contact" 
              onClick={() => setMobileMenuOpen(false)} 
              className="mt-2 py-3 rounded-xl font-semibold text-center bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-black shadow-lg shadow-cyan-500/20"
            >
              Let's Talk
            </a>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 md:pt-48 md:pb-36 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 flex flex-col items-start text-left z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/50 border border-cyan-500/30 text-cyan-400 text-xs font-semibold mb-6 shadow-inner shadow-cyan-500/20">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>Next-Gen Design & Engineering Agency</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6">
              We Build <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-fuchsia-500 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(6,182,212,0.3)]">Digital Empires</span> with Neon Precision.
            </h1>

            <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mb-10 font-normal leading-relaxed">
              We craft high-performance web applications, immersive 3D experiences, and cutting-edge brand identities for category leaders and visionary startups.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
              <a 
                href="#work" 
                className="relative group px-8 py-4 rounded-2xl font-bold text-black bg-gradient-to-r from-cyan-400 via-teal-400 to-cyan-300 shadow-[0_0_30px_rgba(6,182,212,0.5)] hover:shadow-[0_0_40px_rgba(6,182,212,0.8)] transition-all duration-300 flex items-center justify-center gap-3 text-center"
              >
                <span>Explore Our Work</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
              </a>

              <a 
                href="#contact" 
                className="px-8 py-4 rounded-2xl font-bold text-slate-200 bg-slate-900/80 border border-slate-800 hover:border-fuchsia-500/50 hover:text-white transition-all duration-300 flex items-center justify-center gap-2 text-center shadow-lg shadow-black"
              >
                <Terminal className="w-5 h-5 text-fuchsia-400" />
                <span>Book a Discovery Call</span>
              </a>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-8 mt-16 pt-10 border-t border-slate-800/80 w-full">
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold text-cyan-400 mb-1">98%</div>
                <div className="text-xs sm:text-sm text-slate-400 font-medium">Client Satisfaction</div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold text-fuchsia-400 mb-1">120+</div>
                <div className="text-xs sm:text-sm text-slate-400 font-medium">Projects Delivered</div>
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold text-teal-400 mb-1">15+</div>
                <div className="text-xs sm:text-sm text-slate-400 font-medium">Global Awards</div>
              </div>
            </div>

          </div>

          {/* Hero Visual / Interactive Card Mockup */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              
              {/* Outer decorative glow border */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-blue-600 rounded-3xl blur-xl opacity-40 animate-pulse" />

              <div className="relative bg-[#0A0A12] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl backdrop-blur-xl">
                
                {/* Terminal header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/80" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                    <div className="w-3 h-3 rounded-full bg-green-500/80" />
                  </div>
                  <span className="text-xs font-mono text-cyan-400">nexus-engine.jsx</span>
                </div>

                {/* Code snippet simulation */}
                <div className="font-mono text-xs sm:text-sm text-slate-300 space-y-3 leading-relaxed">
                  <div className="text-fuchsia-400">const <span className="text-cyan-300">NexusStudio</span> = () =&gt; &#123;</div>
                  <div className="pl-4 text-slate-400">
                    <span className="text-cyan-400">return</span> (
                  </div>
                  <div className="pl-8 text-emerald-300">
                    &lt;<span className="text-yellow-300">Experience</span> <span className="text-cyan-300">mode</span>=<span className="text-orange-300">"hyper"</span>&gt;
                  </div>
                  <div className="pl-12 text-slate-300">
                    &lt;<span className="text-yellow-300">