/**
 * Social Proof & Live Activity System
 * Lightweight, performant notifications to drive conversions
 */
(function() {
    'use strict';

    // ─── Configuration ─────────────────────────────────────────
    const CONFIG = {
        popupInterval: { min: 8000, max: 12000 },   // ms between popups
        popupDuration: 4500,                          // ms popup stays visible
        animationDuration: 500,                       // ms slide animation
        enableSound: true,
        soundVolume: 0.15
    };

    // ─── Data Pools ────────────────────────────────────────────
    const NAMES = ['Ahmed', 'Rahul', 'Ayaan', 'Priya', 'Simran', 'Arjun', 'Neha', 'Ravi', 'Ananya', 'Karan'];
    const CITIES = ['Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Jaipur'];

    const PRODUCTS = [
        'Wedding Website', 'Joyful Birthday', 'Sincere Apology',
        'Luxury Hotel Website', 'cafe website', 'Premium Salon Website',
        'Real Estate Pro Website', 'Personal Portfolio Website',
        'Print Store Website', 'Smart QR Menu System', 'Creative Portfolio Website'
    ];

    const TEMPLATES = [
        { emoji: '🔥', text: (name, city, product) => `${name} from ${city} just purchased ${product}` },
        { emoji: '💖', text: (name, city, product) => `${name} just ordered a ${product}` },
        { emoji: '🚀', text: (name, city, product) => `New order received for ${product}` },
        { emoji: '✨', text: (name, city, product) => `Client from ${city} started ${product}` },
        { emoji: '🎉', text: (name, city, product) => `${name} from ${city} is customizing ${product}` },
        { emoji: '⚡', text: (name, city, product) => `${product} just went live for ${name}` },
    ];

    // ─── Badge Assignments (deterministic per card index) ─────
    const BADGES = [
        { text: '🔥 Trending',     gradient: 'linear-gradient(135deg, #ff6b35, #f7931e)' },
        { text: '❤️ Most Loved',   gradient: 'linear-gradient(135deg, #ff6b6b, #ee5a24)' },
        { text: '💎 Premium',      gradient: 'linear-gradient(135deg, #a855f7, #6366f1)' },
        { text: '⚡ Fast Delivery', gradient: 'linear-gradient(135deg, #f59e0b, #eab308)' },
        { text: '🚀 Best Seller',  gradient: 'linear-gradient(135deg, #10b981, #059669)' },
    ];

    const URGENCY_TEXTS = [
        '⏳ Only 3 slots left today',
        '🔥 High demand — limited availability',
        '⏳ Only 2 slots left today',
        '🔥 High demand',
        '⏳ Only 5 slots left this week',
    ];

    // ─── Utility ───────────────────────────────────────────────
    function pick(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function randomBetween(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // ─── Notification Sound (Web Audio API — no file needed) ──
    let audioCtx = null;
    function playNotificationSound() {
        if (!CONFIG.enableSound) return;
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            
            // Soft "ding" — two quick tones
            const now = audioCtx.currentTime;

            // Tone 1
            const osc1 = audioCtx.createOscillator();
            const gain1 = audioCtx.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(880, now);           // A5
            gain1.gain.setValueAtTime(CONFIG.soundVolume, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
            osc1.connect(gain1);
            gain1.connect(audioCtx.destination);
            osc1.start(now);
            osc1.stop(now + 0.3);

            // Tone 2 (higher, softer)
            const osc2 = audioCtx.createOscillator();
            const gain2 = audioCtx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(1318.5, now + 0.08); // E6
            gain2.gain.setValueAtTime(CONFIG.soundVolume * 0.6, now + 0.08);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
            osc2.connect(gain2);
            gain2.connect(audioCtx.destination);
            osc2.start(now + 0.08);
            osc2.stop(now + 0.35);
        } catch(e) {
            // Silently fail if audio context not available
        }
    }

    // ─── 1. Live Popup System ──────────────────────────────────
    function createPopupContainer() {
        const container = document.createElement('div');
        container.id = 'social-proof-popup';
        container.className = 'sp-popup';
        container.innerHTML = `
            <div class="sp-popup-inner">
                <div class="sp-popup-emoji"></div>
                <div class="sp-popup-content">
                    <p class="sp-popup-text"></p>
                    <span class="sp-popup-time">Just now</span>
                </div>
                <button class="sp-popup-close" aria-label="Close notification">&times;</button>
            </div>
        `;
        document.body.appendChild(container);

        // Close button
        container.querySelector('.sp-popup-close').addEventListener('click', () => {
            hidePopup(container);
        });

        return container;
    }

    function showPopup(container) {
        const template = pick(TEMPLATES);
        const name = pick(NAMES);
        const city = pick(CITIES);
        const product = pick(PRODUCTS);

        container.querySelector('.sp-popup-emoji').textContent = template.emoji;
        container.querySelector('.sp-popup-text').textContent = template.text(name, city, product);

        const times = ['Just now', '2 min ago', '5 min ago', '1 min ago'];
        container.querySelector('.sp-popup-time').textContent = pick(times);

        container.classList.add('sp-popup-visible');
        playNotificationSound();

        // Auto-hide
        setTimeout(() => hidePopup(container), CONFIG.popupDuration);
    }

    function hidePopup(container) {
        container.classList.remove('sp-popup-visible');
    }

    function startPopupLoop(container) {
        // Initial delay of 5s
        setTimeout(() => {
            showPopup(container);
            scheduleNext(container);
        }, 5000);
    }

    function scheduleNext(container) {
        const delay = randomBetween(CONFIG.popupInterval.min, CONFIG.popupInterval.max);
        setTimeout(() => {
            showPopup(container);
            scheduleNext(container);
        }, delay);
    }

    // ─── 2. Product Badges ─────────────────────────────────────
    function addProductBadges() {
        const cards = document.querySelectorAll('.template-card');
        cards.forEach((card, index) => {
            const badge = BADGES[index % BADGES.length];
            const imgWrapper = card.querySelector('.card-img-wrapper');
            if (!imgWrapper) return;

            // Don't add if badge already exists
            if (card.querySelector('.sp-badge')) return;

            const badgeEl = document.createElement('span');
            badgeEl.className = 'sp-badge';
            badgeEl.textContent = badge.text;
            badgeEl.style.background = badge.gradient;
            imgWrapper.appendChild(badgeEl);
        });
    }

    // ─── 3. Urgency Text ───────────────────────────────────────
    function addUrgencyTexts() {
        const cards = document.querySelectorAll('.template-card');
        cards.forEach((card, index) => {
            const cardContent = card.querySelector('.card-content');
            if (!cardContent) return;

            // Don't add if urgency text already exists
            if (card.querySelector('.sp-urgency')) return;

            const priceWrapper = card.querySelector('.price-wrapper');
            if (!priceWrapper) return;

            const urgencyEl = document.createElement('div');
            urgencyEl.className = 'sp-urgency';
            urgencyEl.textContent = URGENCY_TEXTS[index % URGENCY_TEXTS.length];

            // Insert urgency text after the feature-icons, before card-actions
            const featureIcons = cardContent.querySelector('.feature-icons');
            if (featureIcons) {
                featureIcons.insertAdjacentElement('afterend', urgencyEl);
            }
        });
    }

    // ─── 4. Live Visitor Counter (hero section) ────────────────
    function addVisitorCounter() {
        const hero = document.querySelector('.hero-content');
        if (!hero || document.querySelector('.sp-visitor-counter')) return;

        const count = randomBetween(23, 67);
        const counter = document.createElement('div');
        counter.className = 'sp-visitor-counter';
        counter.innerHTML = `<span class="sp-pulse-dot"></span> <strong>${count}</strong> people are viewing templates right now`;
        
        const heroSubtitle = hero.querySelector('.hero-subtitle');
        if (heroSubtitle) {
            heroSubtitle.insertAdjacentElement('afterend', counter);
        }
    }

    // ─── Initialize Everything ─────────────────────────────────
    function init() {
        // Only run on the main page (index.html)
        const popup = createPopupContainer();
        startPopupLoop(popup);
        addProductBadges();
        addUrgencyTexts();
        addVisitorCounter();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
