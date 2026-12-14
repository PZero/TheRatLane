// Imported by the generated service worker: shows Rat Lane notifications and opens the app on tap.
self.addEventListener('push', (event) => {
  let j = {};
  try { j = event.data ? event.data.json() : {}; } catch { j = { data: { body: event.data && event.data.text() } }; }
  const d = { ...(j.notification || {}), ...(j.data || {}) };
  event.waitUntil(self.registration.showNotification(d.title || 'The Rat Lane', {
    body: d.body || '',
    icon: '/pwa-192x192.png',
    badge: '/badge-96.png',
    tag: d.tag || 'rat-lane',
    renotify: true,
    data: { url: d.url || '/' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || '/', self.location.origin).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url.startsWith(self.location.origin)) { await c.focus(); if ('navigate' in c) await c.navigate(url).catch(() => {}); return; }
    }
    await self.clients.openWindow(url);
  })());
});
