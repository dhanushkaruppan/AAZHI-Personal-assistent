/* Minimal service worker: makes AAZHI installable as an app without caching
   stale UI. Every request goes to the network, so updates are instant. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => { /* network-first: let the browser handle it */ });
