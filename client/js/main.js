// Theme Toggle Injection (Immediate payload to prevent flash)
const savedTheme = localStorage.getItem('theme') || 'light';
if (savedTheme === 'dark') {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'css/dark-theme.css';
    link.id = 'dark-theme-style';
    document.head.appendChild(link);
}

document.addEventListener('DOMContentLoaded', () => {
    // 0. Theme Toggle
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    
    if (savedTheme === 'dark' && themeIcon) {
        themeIcon.classList.replace('ph-moon', 'ph-sun');
    }

    if (themeToggle && themeIcon) {
        themeToggle.addEventListener('click', () => {
            const isDark = document.getElementById('dark-theme-style') !== null;
            if (isDark) {
                // Remove Dark -> Swaps to Light
                document.getElementById('dark-theme-style').remove();
                localStorage.setItem('theme', 'light');
                themeIcon.classList.replace('ph-sun', 'ph-moon');
            } else {
                // Add Dark -> Swaps to Dark
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = 'css/dark-theme.css';
                link.id = 'dark-theme-style';
                document.head.appendChild(link);
                localStorage.setItem('theme', 'dark');
                themeIcon.classList.replace('ph-moon', 'ph-sun');
            }
        });
    }

    // 1. Navbar Sticky & Blur on Scroll
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Smooth Fade-in on Scroll (Intersection Observer)
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const fadeEls = document.querySelectorAll('.fade-in-section');
    fadeEls.forEach(el => observer.observe(el));

    // 3. Dynamic Template Rendering & Filtering
    const templateGrid = document.querySelector('.template-grid');
    const filterBtns = document.querySelectorAll('.filter-btn');
    let allTemplates = [];

    const renderTemplates = (filter = 'all') => {
        templateGrid.innerHTML = '';
        const filtered = filter === 'all' ? allTemplates : allTemplates.filter(t => t.category === filter);

        filtered.forEach(template => {
            const card = document.createElement('div');
            card.className = 'template-card glass-card';
            card.setAttribute('data-category', template.category);
            card.style.opacity = '0';
            card.style.transform = 'scale(0.95)';

            const featuresHtml = (template.features || []).map(f => `<div class="feature-item">${f}</div>`).join('');
            const tagsHtml = (template.tags || []).map(t => `<span class="offer-tag">${t}</span>`).join('');
            const priceOriginalHtml = template.originalPrice ? `<span class="price-original">₹${template.originalPrice}</span>` : '';

            card.innerHTML = `
                <div class="card-img-wrapper">
                    <img src="${template.image}" alt="${template.title}" loading="lazy">
                    <div class="price-wrapper price-tag">
                        ${priceOriginalHtml}
                        <span>₹${template.price}</span>
                    </div>
                    ${tagsHtml}
                </div>
                <div class="card-content">
                    <h3>${template.title}</h3>
                    <p>${template.description}</p>
                    <div class="feature-icons">${featuresHtml}</div>
                    <div class="card-actions">
                        <a href="/preview/${template.id}" class="btn-outline" style="text-align: center; text-decoration: none;">Preview</a>
                        <button class="btn-primary-sm glow-btn">Make it yours</button>
                    </div>
                </div>
            `;

            templateGrid.appendChild(card);
            
            // Animation
            setTimeout(() => {
                card.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
            }, 50);

            // Setup 'Make it yours' button
            card.querySelector('.btn-primary-sm').addEventListener('click', () => {
                window.location.href = `/product/${template.id}`;
            });
        });
    };

    // Initial Fetch
    fetch('/api/templates')
        .then(res => res.json())
        .then(data => {
            allTemplates = data;
            renderTemplates();
        });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderTemplates(btn.getAttribute('data-filter'));
        });
    });

    // 5. Mobile Menu Toggle Logic
    const hamburgerBtn = document.querySelector('.mobile-menu-btn');
    const mobileNav = document.getElementById('mobileNav');
    const closeBtn = document.querySelector('.mobile-close-btn');

    if(hamburgerBtn && mobileNav) {
        hamburgerBtn.addEventListener('click', () => {
            mobileNav.classList.add('active');
            document.body.style.overflow = 'hidden'; // stop scroll
        });

        closeBtn.addEventListener('click', () => {
            mobileNav.classList.remove('active');
            document.body.style.overflow = ''; 
        });

        const mobileLinks = mobileNav.querySelectorAll('.mobile-link, .btn-primary');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileNav.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    // 6. Smooth scroll logic (Desktop & Mobile Links)
    const allScrollLinks = document.querySelectorAll('a[href^="#"]');
    allScrollLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetSection = document.querySelector(targetId);
            if(targetSection) {
                e.preventDefault();
                targetSection.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // 7. Scrollspy Active Link Logic
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-links .nav-item');

    window.addEventListener('scroll', () => {
        let current = '';
        const scrollY = window.pageYOffset;

        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 120; // offset for sticky nav

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === `#${current}`) {
                item.classList.add('active');
            }
        });
    });

    // 8. Contact Form Routing
    const contactWhatsAppBtn = document.getElementById('contactWhatsAppBtn');
    const contactEmailBtn = document.getElementById('contactEmailBtn');
    
    const getContactDetails = () => {
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const message = document.getElementById('message').value;
        if (!name || !email || !message) {
            alert('Please fill out all fields before sending.');
            return null;
        }
        return { name, email, message };
    };

    if (contactWhatsAppBtn) {
        contactWhatsAppBtn.addEventListener('click', () => {
            const data = getContactDetails();
            if (!data) return;
            const text = `Hi Ahmad! I have an inquiry from your website.\n\nName: ${data.name}\nEmail: ${data.email}\nMessage: ${data.message}`;
            window.open(`https://wa.me/918088271964?text=${encodeURIComponent(text)}`, '_blank');
        });
    }

    if (contactEmailBtn) {
        contactEmailBtn.addEventListener('click', () => {
            const data = getContactDetails();
            if (!data) return;
            const body = `Hi Ahmad,\n\nName: ${data.name}\nEmail: ${data.email}\nMessage:\n${data.message}`;
            window.location.href = `mailto:thugbhai86@gmail.com?subject=Website Inquiry: ${data.name}&body=${encodeURIComponent(body)}`;
        });
    }
});
