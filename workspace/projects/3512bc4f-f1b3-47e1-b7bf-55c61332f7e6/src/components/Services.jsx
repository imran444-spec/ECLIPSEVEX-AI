import React, { useState } from 'react';
import { Palette, Code, Megaphone, Smartphone, Sparkles, ArrowRight } from 'lucide-react';

const services = [
  {
    icon: <Palette className="w-8 h-8 text-cyan-400" />,
    title: "Brand Architecture & Identity",
    description: "Crafting iconic visual systems, typography, and design languages that establish market dominance and unforgettable presence.",
    tags: ["Visual Identity", "Design Systems", "Typography", "Guidelines"],
    glowColor: "group-hover:shadow-[0_0_30px_rgba(6,182,212,0.3)]",
    borderColor: "group-hover:border-cyan-400"
  },
  {
    icon: <Code className="w-8 h-8 text-fuchsia-400" />,
    title: "Immersive Web Engineering",
    description: "Building high-performance, lightning-fast digital experiences with cutting-edge animations, WebGL, and robust architecture.",
    tags: ["React / Next.js", "WebGL", "Interactive UI", "Full-Stack"],
    glowColor: "group-hover:shadow-[0_0_30px_rgba(217,70,239,0.3)]",
    borderColor: "group-hover:border-fuchsia-400"
  },
  {
    icon: <Megaphone className="w-8 h-8 text-cyan-400" />,
    title: "Digital Growth & Strategy",
    description: "Data-driven campaigns and conversion-optimized funnels designed to scale your brand exponentially in competitive markets.",
    tags: ["Growth Marketing", "SEO Strategy", "Analytics", "Funnels"],
    glowColor: "group-hover:shadow-[0_0_30px_rgba(6,182,212,0.3)]",
    borderColor: "group-hover:border-cyan-400"
  },
  {
    icon: <Smartphone className="w-8 h-8 text-fuchsia-400" />,
    title: "Product Design & UX/UI",
    description: "User-centric mobile and web application interfaces that combine breathtaking aesthetics with seamless, intuitive workflows.",
    tags: ["Mobile Apps", "UX Research", "Wireframing", "Prototyping"],
    glowColor: "group-hover:shadow-[0_0_30px_rgba(217,70,239,0.3)]",
    borderColor: "group-hover:border-fuchsia-400"
  },
  {
    icon: <Sparkles className="w-8 h-8 text-cyan-400" />,
    title: "Motion Design & 3D Art",
    description: "Captivating kinetic typography, 3D renders, and cinematic motion graphics that bring static brands into living dimensions.",
    tags: ["3D Modeling", "Motion Graphics", "CGI", "Sound Design"],
    glowColor: "group-hover:shadow-[0_0_30px_rgba(6,182,212,0.3)]",
    borderColor: "group-hover:border-cyan-400"
  }
];

export default function Services() {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <section id="services" className="relative py-28 bg-[#030712] text-white overflow-hidden">
      {/* Background neon glows */}
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-fuchsia-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            Our Expertise
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">
            Engineered for <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">Digital Dominance</span>
          </h2>
          <p className="text-gray-400 text-lg">
            We merge visionary design with relentless engineering to create digital products that command attention and drive exponential growth.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div
              key={index}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={`group relative p-8 rounded-2xl bg-gray-900/40 border border-gray-800/80 backdrop-blur-xl transition-all duration-500 ${service.glowColor} ${service.borderColor} ${
                index === 4 ? 'lg:col-span-2' : ''
              }`}
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />
              
              <div className="relative z-10 flex flex-col h-full justify-between">
                <div>
                  <div className="w-16 h-16 rounded-xl bg-gray-800/80 border border-gray-700/50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    {service.icon}
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-4 text-gray-100 group-hover:text-cyan-300 transition-colors">
                    {service.title}
                  </h3>
                  
                  <p className="text-gray-400 leading-relaxed mb-8">
                    {service.description}
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {service.tags.map((tag, tagIdx) => (
                      <span 
                        key={tagIdx}
                        className="text-xs px-3 py-1 rounded-full bg-gray-800/80 border border-gray-700/60 text-gray-300 group-hover:border-cyan-500/30 transition-colors"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <a 
                    href="#contact" 
                    className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-400 hover:text-fuchsia-400 transition-colors group/link"
                  >
                    <span>Explore capability</span>
                    <ArrowRight className="w-4 h-4 transform group-hover/link:translate-x-1 transition-transform" />
                  </a>
                </div>
              </div>
            </div>
          ))}

          {/* Call to action card */}
          <div className="group relative p-8 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-gray-900/60 to-fuchsia-950/40 border border-cyan-500/30 backdrop-blur-xl flex flex-col justify-between hover:shadow-[0_0_40px_rgba(6,182,212,0.2)] transition-all duration-500">
            <div>
              <div className="w-16 h-16 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Sparkles className="w-8 h-8 text-cyan-400 animate-pulse" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-white">Have a custom vision in mind?</h3>
              <p className="text-gray-300 leading-relaxed mb-8">
                We thrive on impossible briefs and complex engineering challenges. Let's build something extraordinary together.
              </p>
            </div>
            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-3 w-full py-4 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-600 text-white font-bold shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_35px_rgba(217,70,239,0.6)] transition-all duration-300"
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}