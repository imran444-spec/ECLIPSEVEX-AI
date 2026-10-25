// Premium Streaming Tool-Call & Response UI
// Upgraded with:
// - Inline streaming status indicators inside the response flow instead of top cards
// - Smooth eased progress simulation for inline event loops
// - Dynamic blur sharpening (2 + 7 * (1-p)^2)
// - 500ms veil fade on completion
// - Pulsing icon with alpha only
// - Ticking timer frozen at end
// - No recomposition, only DOM/CSS mutations
// - Accessible live region
// - Mobile-first, editorial design

(function() {
  "use strict";

  const CONFIG = {
    accent: 'var(--accent, #c9933b)',
    pulseDuration: 1200,
    blurFadeMs: 500,
    timerInterval: 100,
    easedProgressScale: 0.92
  };

  class InlineToolCallIndicator {
    constructor({ id, icon, runningLabel, doneLabel, argument, durationMs = 2000, result = "success" }) {
      this.id = id;
      this.icon = icon || '⚡';
      this.runningLabel = runningLabel;
      this.doneLabel = doneLabel;
      this.argument = argument;
      this.durationMs = durationMs;
      this.result = result;
      this.done = false;
      this.element = this.createElement();
      this.start();
    }

    createElement() {
      const wrapper = document.createElement('div');
      wrapper.className = 'inline-tool-event-item running';
      wrapper.setAttribute('data-tool-id', this.id);
      wrapper.setAttribute('aria-live', 'polite');

      const iconEl = document.createElement('span');
      iconEl.className = 'inline-tool-icon pulsing-icon';
      iconEl.textContent = this.icon;
      iconEl.setAttribute('aria-hidden', 'true');

      const contentEl = document.createElement('div');
      contentEl.className = 'inline-tool-content';

      const labelEl = document.createElement('span');
      labelEl.className = 'inline-tool-label';
      labelEl.innerHTML = `<span class="tool-verb">${this.runningLabel}</span> <span class="tool-arg">${this.argument}</span>`;
      this.labelEl = labelEl;

      const timerEl = document.createElement('span');
      timerEl.className = 'inline-tool-timer';
      timerEl.textContent = '0.0s';
      this.timerEl = timerEl;

      const hairlineEl = document.createElement('div');
      hairlineEl.className = 'inline-tool-hairline';
      this.hairlineEl = hairlineEl;

      contentEl.appendChild(labelEl);
      wrapper.appendChild(iconEl);
      wrapper.appendChild(contentEl);
      wrapper.appendChild(timerEl);
      wrapper.appendChild(hairlineEl);

      return wrapper;
    }

    start() {
      this.startTime = performance.now();
      this.progress = 0;
      this.timerTickId = setInterval(() => this.updateTimer(), CONFIG.timerInterval);
      requestAnimationFrame(() => this.animateProgress());
    }

    animateProgress() {
      if (this.done) return;
      const elapsed = performance.now() - this.startTime;
      let target = CONFIG.easedProgressScale * (elapsed / this.durationMs);
      if (target > CONFIG.easedProgressScale) target = CONFIG.easedProgressScale;

      this.progress = target;
      this.updateVisuals();

      if (!this.done) {
        requestAnimationFrame(() => this.animateProgress());
      }
    }

    updateVisuals() {
      const p = this.progress;
      const blurAmount = 2 + 7 * Math.pow(1 - p, 2);
      this.labelEl.style.filter = `blur(${blurAmount}px)`;
      const totalWidth = this.element.offsetWidth || 280;
      this.hairlineEl.style.width = `${p * totalWidth}px`;
    }

    updateTimer() {
      if (this.done) return;
      const elapsed = performance.now() - this.startTime;
      this.timerEl.textContent = `${(elapsed / 1000).toFixed(1)}s`;
    }

    complete(finalResult, finalDuration) {
      if (this.done) return;
      this.done = true;
      if (finalResult) this.result = finalResult;
      if (finalDuration) this.durationMs = finalDuration;

      clearInterval(this.timerTickId);
      this.element.classList.remove('running');
      this.element.classList.add('done');

      const verbSpan = this.labelEl.querySelector('.tool-verb');
      if (verbSpan) verbSpan.textContent = this.doneLabel;

      const argSpan = this.labelEl.querySelector('.tool-arg');
      if (argSpan) argSpan.textContent = `${this.result} · ${(this.durationMs / 1000).toFixed(1)}s`;

      const iconEl = this.element.querySelector('.inline-tool-icon');
      if (iconEl) {
        iconEl.textContent = '✓';
        iconEl.classList.remove('pulsing-icon');
        iconEl.classList.add('done-icon');
      }

      this.timerEl.textContent = `${(this.durationMs / 1000).toFixed(1)}s`;
      this.hairlineEl.style.width = '100%';

      // Blur fade out over 500ms
      const fadeStart = performance.now();
      const animateFade = (now) => {
        const t = Math.min(1, (now - fadeStart) / 500);
        const blur = 2 * (1 - t);
        this.labelEl.style.filter = `blur(${blur}px)`;
        if (t < 1) {
          requestAnimationFrame(animateFade);
        } else {
          this.labelEl.style.filter = 'none';
          this.element.classList.add('blur-faded');
        }
      };
      requestAnimationFrame(animateFade);
    }
  }

  // Export globally for the streaming engine
  window.InlineToolCallIndicator = InlineToolCallIndicator;
})();
