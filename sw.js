/* Retire the old cache-first ESS worker. No employee data or HTML cached.
   Web Push keeps its separate firebase-messaging worker; do not register this
   legacy URL from the new app. Existing installs update automatically. */
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(caches.delete('hr-app-store').then(()=>self.clients.claim())));
