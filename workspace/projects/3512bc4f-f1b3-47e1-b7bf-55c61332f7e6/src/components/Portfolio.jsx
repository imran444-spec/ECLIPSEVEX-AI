import React, { useState } from 'react';
import { ExternalLink, ArrowUpRight, Sparkles, Filter } from 'lucide-react';

const Portfolio = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [hoveredId, setHoveredId] = useState(null);

  const categories = ['All', 'Brand Identity', 'Web & App', 'Motion & 3D', 'Editorial'];

  const projects = [
    {
      id: 1,
      title: 'Vortex Cybernetics',
      category: 'Brand Identity',
      client: 'Vortex Corp',
      year: '2024',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      description: 'Futuristic brand identity and motion system for an autonomous quantum computing firm.',
      tags: ['Branding', '3D Motion', 'Design System'],
      accent: '#00f0ff'
    },
    {
      id: 2,
      title: 'Neon Horizon OS',
      category: 'Web & App',
      client: 'Horizon Labs',
      year: '2024',
      image: 'https://images.unsplash.com/photo-[REDACTED:us_phone]-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
      description: 'Immersive web interface and operating system skin designed for immersive spatial computing.',
      tags: ['UI/UX', 'React', 'WebGL'],
      accent: '#b026ff'
    },
    {
      id: 3,
      title: 'Aetheris Audio',
      category: 'Motion & 3D',
      client: 'Aetheris Sound',
      year: '2023',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      description: 'High-end product visualization and interactive sound sculpture web showcase.',
      tags: ['3D Rendering', 'Sound Design', 'CGI'],
      accent: '#00f0ff'
    },
    {
      id: 4,
      title: 'Chronos Luxury Watch',
      category: 'Editorial',
      client: 'Chronos Horology',
      year: '2023',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
      description: 'Minimalist editorial layout and high-conversion e-commerce flagship experience.',
      tags: ['E-Commerce', 'Art Direction', 'Typography'],
      accent: '#b026ff'
    },
    {
      id: 5,
      title: 'Krypton Protocol',
      category: 'Web & App',
      client: 'Krypton DAO',
      year: '2024',
      image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&q=80',
      description: 'Decentralized finance dashboard featuring custom neon data visualization charts.',
      tags: ['Fintech', 'Dashboard', 'Data Viz'],
      accent: '#00f0ff'
    },
    {
      id: 6,
      title: 'Spectra Magazine',
      category: 'Editorial',
      client: 'Spectra Media',
      year: '2023',
      image: 'https://images.unsplash.com/photo-[REDACTED:us_phone]-3a31243564d0?auto=format&fit=crop&w=1200&q=80',
      description: 'Bilingual digital publication celebrating boundary-pushing contemporary art and design.',
      tags: ['Editorial', 'Typography', 'Publishing'],
      accent: '#b026ff'
    }
  ];

  const filteredProjects = activeCategory === 'All' 
    ? projects 
    : projects.filter(p => p.category === activeCategory);

  return (
    <section id="portfolio" className="relative py-32 bg-slate-950 text-white overflow-hidden">
      {/* Background Neon Glows */}
      <div className="absolute top-1/4 -left-48 w-96 h-96 bg-cyan-500/10 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-purple-500/10 rounded-full blur-[128px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-4">
              <Sparkles size={14} className="animate-pulse" />
              <span>Selected Works</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight font-sans">
              Crafted with <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">Precision</span> & Edge.
            </h2>
          </div>
          
          <p className="text-slate-400 max-w-md text-base leading-relaxed">
            Explore our latest case studies spanning immersive web applications, disruptive brand identities, and hyper-detailed 3D motion design.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-12 scrollbar-none">
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 mr-2 text-sm">
            <Filter size={14} />
            <span>Filter:</span>
          </div>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap ${
                activeCategory === category
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-lg shadow-cyan-500/25 border border-cyan-400/30'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800/80'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Portfolio Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="group relative bg-slate-900/60 rounded-3xl border border-slate-800/80 overflow-hidden backdrop-blur-xl transition-all duration-500 hover:border-cyan-500/50 hover:shadow-2xl hover:shadow-cyan-500/10 flex flex-col"
              onMouseEnter={() => setHoveredId(project.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {/* Image Preview Container */}
              <div className="relative h-72 w-full overflow-hidden bg-slate-950">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 filter saturate-75 group-hover:saturate-100"
                />
                
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500" />
                
                {/* Top Meta Badge */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                  <span className="px-3 py-1 rounded-full bg-slate-950/70 backdrop-blur-md border border-slate-800 text-slate-300 text-xs font-mono">
                    {project.category}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-slate-950/70 backdrop-blur-md border border-slate-800 text-slate-400 text-xs font-mono">
                    {project.year}
                  </span>
                </div>

                {/* Floating Quick Action Button */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-slate-950/40 backdrop-blur-sm z-20">
                  <button className="px-6 py-3 rounded-2xl bg-cyan-500 text-slate-950 font-bold text-sm tracking-wide shadow-xl shadow-cyan-500/40 flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:bg-cyan-400">
                    <span>View Case Study</span>
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </div>

              {/* Content Details */}
              <div className="p-6 flex flex-col flex-grow justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono uppercase tracking-widest text-cyan-400/80">
                      Client: {project.client}
                    </span>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-white group-hover:text-cyan-400 transition-colors duration-300 mb-3 flex items-center justify-between">
                    <span>{project.title}</span>
                  </h3>
                  
                  <p className="text-slate-400 text-sm leading-relaxed mb-6">
                    {project.description}
                  </p>
                </div>

                {/* Tags Footer */}
                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag, idx) => (
                      <span 
                        key={idx}
                        className="text-xs px-2.5 py-1 rounded-lg bg-slate-800/50 text-slate-300 font-mono border border-slate-700/50"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  
                  <div className="w-8 h-8 rounded-xl bg-slate-800/80 flex items-center justify-center text-slate-400 group-hover:bg-cyan-500 group-hover:text-slate-950 transition-all duration-300">
                    <ExternalLink size={14} />
                  </div>
                </div>
              </div>

              {/* Bottom Neon Line Glow on Hover */}
              <div 
                className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" 
              />
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-20 text-center">
          <div className="inline-flex flex-col sm:flex-row items-center justify-center gap-6 p-8 rounded-3xl bg-gradient-to-r from-slate-900/90 via-slate-900 to-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl w-full max-w-3xl mx-auto">
            <div className="text-left">
              <h4 className="text-xl font-bold text-white mb-1">Have a visionary project in mind?</h4>
              <p className="text-sm text-slate-400">Let's build something extraordinary together.</p>
            </div>
            <a
              href="#contact"
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-sm tracking-wider uppercase shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.02] transition-all duration-300 whitespace-nowrap border border-cyan-400/30"
            >
              Start a Project
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};

export default Portfolio;