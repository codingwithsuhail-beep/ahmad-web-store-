/**
 * Ahmad Web Store — Service Worker
 * Cache-first for static assets, network-first for dynamic
 */

const CACHE_NAME = 'ahmad-web-store-v1';
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/product.html',
    '/success.html',
    '/css/styles.css',
    '/css/dark-theme.css',
    '/js/main.js',
    '/js/social-proof.js',
    '/js/features.js',
    '/manifest.json'
];

// Install — pre-cache shell
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(STATIC_ASSETS);
        }).then(() => self.skipWaiting())
    );
});

// Activate — clean old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch — stale-while-revalidate for HTML, cache-first for assets
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') return;

    // Skip external requests (fonts, CDN scripts)
    if (url.origin !== location.origin) {
        event.respondWith(
            fetch(request).catch(() => caches.match(request))
        );
        return;
    }

    // HTML pages — network-first (always try fresh)
    if (request.headers.get('accept')?.includes('text/html')) {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
                    return response;
                })
                .catch(() => caches.match(request).then(r => r || offlinePage()))
        );
        return;
    }

    // Images — cache-first
    if (request.destination === 'image') {
        event.respondWith(
            caches.match(request).then(cached => {
                if (cached) return cached;
                return fetch(request).then(response => {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
                    return response;
                });
            })
        );
        return;
    }

    // Everything else — stale-while-revalidate
    event.respondWith(
        caches.match(request).then(cached => {
            const fetchPromise = fetch(request).then(response => {
                const clone = response.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
                return response;
            }).catch(() => cached);

            return cached || fetchPromise;
        })
    );
});

function offlinePage() {
    return new Response(
        `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Offline — Ahmad Web Store</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body {
                    font-family: 'Inter', system-ui, sans-serif;
                    background: #faf9fd;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    min-height: 100vh;
                    text-align: center;
                    padding: 2rem;
                }
                .offline-card {
                    background: rgba(255,255,255,0.7);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255,255,255,0.8);
                    border-radius: 24px;
                    padding: 3rem;
                    max-width: 400px;
                    box-shadow: 0 8px 32px rgba(0,0,0,0.08);
                }
                h1 { font-size: 3rem; margin-bottom: 1rem; }
                h2 { font-size: 1.5rem; margin-bottom: 0.5rem; color: #1c1c1e; }
                p { color: #6e6e73; margin-bottom: 2rem; }
                button {
                    background: linear-gradient(135deg, #ff8c94, #9cb8fa);
                    color: white;
                    border: none;
                    padding: 0.8rem 2rem;
                    border-radius: 999px;
                    font-size: 1rem;
                    cursor: pointer;
                }
            </style>
        </head>
        <body>
            <div class="offline-card">
                <h1>📡</h1>
                <h2>You're Offline</h2>
                <p>It looks like you've lost your internet connection. Please check and try again.</p>
                <button onclick="location.reload()">Try Again</button>
            </div>
        </body>
        </html>`,
        { headers: { 'Content-Type': 'text/html' } }
    );
}
