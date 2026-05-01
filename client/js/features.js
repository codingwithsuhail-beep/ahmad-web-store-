/**
 * Ahmad Web Store — Premium Features
 * Stats Counter, FAQ Accordion, Announcement Bar, WhatsApp Button
 */
(function () {
    'use strict';

    // ═══════════════════════════════════════════════════════════
    // 1. ANIMATED STATS COUNTER (Count-up on scroll)
    // ═══════════════════════════════════════════════════════════
    function initStatsCounter() {
        const counters = document.querySelectorAll('.stat-number');
        if (!counters.length) return;

        const animateCounter = (el) => {
            const target = parseInt(el.getAttribute('data-target'), 10);
            const suffix = el.getAttribute('data-suffix') || '';
            const duration = 2000; // ms
            const startTime = performance.now();

            function update(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Ease-out cubic
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = Math.floor(eased * target);

                el.textContent = current.toLocaleString('en-IN') + suffix;

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    el.textContent = target.toLocaleString('en-IN') + suffix;
                }
            }

            requestAnimationFrame(update);
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counters = entry.target.querySelectorAll('.stat-number');
                    counters.forEach(c => animateCounter(c));
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        const statsSection = document.getElementById('stats-section');
        if (statsSection) observer.observe(statsSection);
    }

    // ═══════════════════════════════════════════════════════════
    // 2. FAQ ACCORDION
    // ═══════════════════════════════════════════════════════════
    function initFAQ() {
        const faqItems = document.querySelectorAll('.faq-item');
        if (!faqItems.length) return;

        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            question.addEventListener('click', () => {
                const isOpen = item.classList.contains('active');

                // Close all others
                faqItems.forEach(i => i.classList.remove('active'));

                // Toggle current
                if (!isOpen) {
                    item.classList.add('active');
                }
            });
        });
    }

    // ═══════════════════════════════════════════════════════════
    // 3. ANNOUNCEMENT BAR
    // ═══════════════════════════════════════════════════════════
    function initAnnouncementBar() {
        const bar = document.getElementById('announcement-bar');
        const closeBtn = document.getElementById('announcement-close');
        if (!bar || !closeBtn) return;

        // Check if user dismissed it this session
        if (sessionStorage.getItem('announcement-dismissed')) {
            bar.style.display = 'none';
            document.body.classList.remove('has-announcement');
            return;
        }

        document.body.classList.add('has-announcement');

        closeBtn.addEventListener('click', () => {
            bar.classList.add('announcement-hiding');
            setTimeout(() => {
                bar.style.display = 'none';
                document.body.classList.remove('has-announcement');
            }, 400);
            sessionStorage.setItem('announcement-dismissed', 'true');
        });
    }

    // ═══════════════════════════════════════════════════════════
    // 4. WHATSAPP FLOATING BUTTON
    // ═══════════════════════════════════════════════════════════
    function initWhatsAppButton() {
        // Create the button dynamically
        if (document.getElementById('wa-float-btn')) return;

        const btn = document.createElement('a');
        btn.id = 'wa-float-btn';
        btn.className = 'wa-float';
        btn.href = 'https://wa.me/918088271964?text=' + encodeURIComponent('Hi Ahmad! I\'m interested in your website services.');
        btn.target = '_blank';
        btn.rel = 'noopener noreferrer';
        btn.setAttribute('aria-label', 'Chat on WhatsApp');
        btn.innerHTML = `
            <svg viewBox="0 0 32 32" width="28" height="28" fill="white">
                <path d="M16.004 0h-.008C7.174 0 0 7.176 0 16c0 3.5 1.128 6.742 3.046 9.378L1.054 31.29l6.118-1.958A15.924 15.924 0 0016.004 32C24.826 32 32 24.822 32 16S24.826 0 16.004 0zm9.31 22.612c-.39 1.1-1.932 2.014-3.182 2.28-.856.18-1.974.324-5.738-1.234-4.814-1.992-7.914-6.878-8.154-7.196-.23-.318-1.932-2.57-1.932-4.902 0-2.33 1.222-3.476 1.656-3.952.434-.476.946-.596 1.262-.596.316 0 .632.002.908.016.292.014.684-.11 1.07.816.39.944 1.328 3.234 1.446 3.47.116.236.194.512.04.826-.156.318-.234.514-.468.79-.234.278-.492.62-.702.832-.234.234-.478.488-.206.958.272.47 1.214 2.002 2.606 3.244 1.788 1.596 3.296 2.09 3.766 2.326.47.236.746.198 1.02-.118.274-.316 1.176-1.37 1.49-1.844.314-.474.628-.394 1.062-.236.434.156 2.762 1.302 3.236 1.54.474.236.79.354.908.55.116.196.116 1.138-.274 2.234z"/>
            </svg>
            <span class="wa-tooltip">Chat with us!</span>
        `;

        // Add pulse ring
        const pulse = document.createElement('span');
        pulse.className = 'wa-pulse-ring';
        btn.appendChild(pulse);

        document.body.appendChild(btn);

        // Show after 2s with animation
        setTimeout(() => btn.classList.add('wa-visible'), 2000);
    }

    // ═══════════════════════════════════════════════════════════
    // 5. PWA INSTALL PROMPT
    // ═══════════════════════════════════════════════════════════
    let deferredPrompt = null;

    function initPWA() {
        // Register service worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then(reg => console.log('SW registered:', reg.scope))
                .catch(err => console.log('SW registration failed:', err));
        }

        // Listen for install prompt
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            showInstallBanner();
        });
    }

    function showInstallBanner() {
        if (document.getElementById('pwa-install-banner')) return;

        const banner = document.createElement('div');
        banner.id = 'pwa-install-banner';
        banner.className = 'pwa-banner';
        banner.innerHTML = `
            <div class="pwa-banner-inner">
                <div class="pwa-banner-text">
                    <strong>📱 Install Ahmad Web Store</strong>
                    <span>Add to your home screen for quick access</span>
                </div>
                <div class="pwa-banner-actions">
                    <button id="pwa-install-btn" class="pwa-btn-install">Install</button>
                    <button id="pwa-dismiss-btn" class="pwa-btn-dismiss">&times;</button>
                </div>
            </div>
        `;
        document.body.appendChild(banner);

        setTimeout(() => banner.classList.add('pwa-banner-visible'), 100);

        document.getElementById('pwa-install-btn').addEventListener('click', async () => {
            if (!deferredPrompt) return;
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            console.log('PWA install:', outcome);
            deferredPrompt = null;
            banner.remove();
        });

        document.getElementById('pwa-dismiss-btn').addEventListener('click', () => {
            banner.classList.remove('pwa-banner-visible');
            setTimeout(() => banner.remove(), 400);
        });
    }

    // ═══════════════════════════════════════════════════════════
    // 6. PRICING TABLE — Tab Switching
    // ═══════════════════════════════════════════════════════════
    function initPricingHighlight() {
        const cards = document.querySelectorAll('.pricing-card');
        cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                // subtle interaction already handled by CSS
            });
        });

        // CTA buttons in pricing go to #templates
        const pricingCTAs = document.querySelectorAll('.pricing-cta');
        pricingCTAs.forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    // ═══════════════════════════════════════════════════════════
    // INIT ALL
    // ═══════════════════════════════════════════════════════════
    function init() {
        initAnnouncementBar();
        initStatsCounter();
        initFAQ();
        initWhatsAppButton();
        initPricingHighlight();
        initPWA();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
