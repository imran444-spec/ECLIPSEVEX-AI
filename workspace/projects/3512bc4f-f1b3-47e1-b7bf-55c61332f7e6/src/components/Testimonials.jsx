import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const testimonialsData = [
  {
    id: 1,
    name: 'Alexandra Vance',
    role: 'Chief Product Officer',
    company: 'Nexus Cybernetics',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    content: 'ECLIPSEVEX transformed our brand identity into an immersive digital masterpiece. Their command of dark mode UI and neon aesthetics gave us a distinct edge in the deep-tech sector.',
    rating: 5,
    highlight: 'Immersive digital masterpiece'
  },
  {
    id: 2,
    name: 'Marcus Thorne',
    role: 'Founder & CEO',
    company: 'Vanguard AI',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    content: 'The level of precision and avant-garde design thinking is unmatched. Every micro-interaction feels intentional and alive. Our conversion rates spiked by 140% post-launch.',
    rating: 5,
    highlight: 'Conversion rates spiked by 140%'
  },
  {
    id: 3,
    name: 'Elena Rostova',
    role: 'Head of Creative',
    company: 'Aether Dynamics',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    content: 'Working with the team was an absolute revelation. They dont just design interfaces; they craft atmospheres that captivate users from the first microsecond.',
    rating: 5,
    highlight: 'Craft atmospheres that captivate'
  },
  {
    id: 4,
    name: 'Julian Kaelen',
    role: 'VP of Design',
    company: 'Hyperion Labs',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    content: 'The neon accents and glassmorphism elements were flawlessly executed. Clean code paired with supreme visual polish—truly world-class agency partners.',
    rating: 5,
    highlight: 'Supreme visual polish'
  }
];

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonialsData.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonialsData.length) % testimonialsData.length);
  };

  const current = testimonialsData[currentIndex];

  return (
    <section id="testimonials" className="relative py-28 bg-[#030305] overflow-hidden text-white">
      {/* Background Neon Glow Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/4 right-10 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-4"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            Client Perspectives
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6"
          >
            Voices of <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500">Visionaries</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gray-400 text-lg sm:text-xl font-light"
          >
            Discover how our digital craftsmanship empowers industry leaders to dominate their markets.
          </motion.p>
        </div>

        {/* Main Testimonial Card Display */}
        <div className="max-w-4xl mx-auto relative">
          <div className="absolute -top-10 -left-10 text-cyan-500/20 pointer-events-none">
            <Quote size={120} strokeWidth={1} />
          </div>

          <div className="relative bg-[#0A0A0F]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 sm:p-12 shadow-[0_0_50px_rgba(0,0,0,0.8)]">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-t-3xl" />

            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="flex flex-col md:flex-row gap-8 items-center md:items-start"
              >
                {/* Author Avatar & Rating */}
                <div className="flex flex-col items-center md:items-start shrink-0 text-center md:text-left">
                  <div className="relative mb-4">
                    <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-cyan-500 to-purple-500 opacity-70 blur-sm" />
                    <img
                      src={current.avatar}
                      alt={current.name}
                      className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-white/20 shadow-xl"
                    />
                  </div>
                  
                  <div className="flex gap-1 mb-2 text-amber-400">
                    {[...Array(current.rating)].map((_, i) => (
                      <Star key={i} size={16} fill="currentColor" />
                    ))}
                  </div>

                  <h3 className="text-xl font-bold text-white mb-0.5">{current.name}</h3>
                  <p className="text-cyan-400 text-sm font-medium">{current.role}</p>
                  <p className="text-gray-400 text-xs font-mono tracking-wider">{current.company}</p>
                </div>

                {/* Testimonial Quote & Highlight */}
                <div className="flex-1 flex flex-col justify-center border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8">
                  <div className="mb-4 inline-block px-3 py-1 rounded-md bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold tracking-wide">
                    "{current.highlight}"
                  </div>

                  <p className="text-gray-200 text-lg sm:text-xl font-light leading-relaxed italic mb-6">
                    "{current.content}"
                  </p>

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                    <span className="text-xs font-mono text-gray-500">
                      0{currentIndex + 1} / 0{testimonialsData.length}
                    </span>

                    {/* Navigation Buttons */}
                    <div className="flex gap-3">
                      <button
                        onClick={handlePrev}
                        aria-label="Previous testimonial"
                        className="p-3 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/10 text-white transition-all duration-300 cursor-pointer shadow-lg group"
                      >
                        <ChevronLeft size={20} className="group-hover:-translate-x-0.5 transition-transform" />
                      </button>
                      <button
                        onClick={handleNext}
                        aria-label="Next testimonial"
                        className="p-3 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/10 text-white transition-all duration-300 cursor-pointer shadow-lg group"
                      >
                        <ChevronRight size={20} className="group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-2 mt-8">
            {testimonialsData.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentIndex === idx
                    ? 'w-8 bg-gradient-to-r from-cyan-400 to-purple-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]'
                    : 'w-2 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}