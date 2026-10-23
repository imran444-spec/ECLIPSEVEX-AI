document.addEventListener('DOMContentLoaded', () => {
  // Mobile Navigation Toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
      const icon = menuToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-xmark');
      }
    });

    // Close mobile menu on link click
    const mobileLinks = mobileMenu.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        const icon = menuToggle.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-xmark');
        }
      });
    });
  }

  // Neon Cursor Glow Effect
  const cursorGlow = document.createElement('div');
  cursorGlow.className = 'fixed pointer-events-none w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl transition-transform duration-100 ease-out -translate-x-1/2 -translate-y-1/2 z-0 hidden md:block';
  document.body.appendChild(cursorGlow);

  let mouseX = 0;
  let mouseY = 0;
  let cursorX = 0;
  let cursorY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateCursor() {
    cursorX += (mouseX - cursorX) * 0.1;
    cursorY += (mouseY - cursorY) * 0.1;
    cursorGlow.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Smooth Scroll for Navigation Links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // Intersection Observer for Reveal Animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('opacity-100', 'translate-y-0');
        entry.target.classList.remove('opacity-0', 'translate-y-10');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  const revealElements = document.querySelectorAll('.reveal');
  revealElements.forEach(el => {
    el.classList.add('transition-all', 'duration-700', 'opacity-0', 'translate-y-10');
    observer.observe(el);
  });

  // Contact Form Handling with Neon Feedback
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner animate-spin mr-2"></i> Sending...';
      submitBtn.classList.add('neon-glow-cyan');

      setTimeout(() => {
        submitBtn.innerHTML = '<i class="fa-solid fa-check mr-2"></i> Message Sent!';
        submitBtn.classList.remove('neon-glow-cyan');
        submitBtn.classList.add('bg-emerald-500', 'text-slate-950', 'border-emerald-400');
        
        contactForm.reset();

        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
          submitBtn.classList.remove('bg-emerald-500', 'text-slate-950', 'border-emerald-400');
          submitBtn.classList.add('bg-cyan-500', 'text-slate-950', 'border-cyan-400');
        }, 4000);
      }, 1500);
    });
  }

  // Interactive Portfolio Filter (if applicable)
  const filterBtns = document.querySelectorAll('.portfolio-filter');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  if (filterBtns.length > 0 && portfolioItems.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active', 'border-cyan-400', 'text-cyan-400', 'shadow-[0_0_15px_rgba(6,182,212,0.4)]'));
        filterBtns.forEach(b => b.classList.add('border-slate-800', 'text-slate-400'));
        
        btn.classList.add('active', 'border-cyan-400', 'text-cyan-400', 'shadow-[0_0_15px_rgba(6,182,212,0.4)]');
        btn.classList.remove('border-slate-800', 'text-slate-400');

        const filterValue = btn.getAttribute('data-filter');

        portfolioItems.forEach(item => {
          if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
            item.style.display = 'block';
            setTimeout(() => {
              item.style.opacity = '1';
              item.style.transform = 'scale(1)';
            }, 50);
          } else {
            item.style.opacity = '0';
            item.style.transform = 'scale(0.95)';
            setTimeout(() => {
              item.style.display = 'none';
            }, 300);
          }
        });
      });
    });
  }

  // Navbar background change on scroll
  const navbar = document.querySelector('header');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar.classList.add('bg-slate-950/90', 'backdrop-blur-md', 'border-b', 'border-cyan-500/20', 'shadow-[0_10px_30px_rgba(0,0,0,0.8)]');
      } else {
        navbar.classList.remove('bg-slate-950/90', 'backdrop-blur-md', 'border-b', 'border-cyan-500/20', 'shadow-[0_10px_30px_rgba(0,0,0,0.8)]');
      }
    });
  }
});