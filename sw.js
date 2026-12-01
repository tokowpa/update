const CACHE_NAME = 'bacafoto-share-cache-v1';
const SHARED_IMAGE_KEY = '/shared-photo-data';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Tangkap pengiriman foto dari Android Share Sheet (POST /share-target)
  if (event.request.method === 'POST' && url.pathname.endsWith('/share-target')) {
    event.respondWith(
      (async () => {
        try {
          const formData = await event.request.formData();
          const file = formData.get('photos');

          if (file && file instanceof File) {
            const cache = await caches.open(CACHE_NAME);
            const headers = new Headers({
              'Content-Type': file.type || 'image/jpeg',
              'X-File-Name': encodeURIComponent(file.name || 'shared-image.jpg')
            });
            await cache.put(SHARED_IMAGE_KEY, new Response(file, { headers }));
          }

          return Response.redirect('./index.html?shared=1', 303);
        } catch (err) {
          return Response.redirect('./index.html?share_error=1', 303);
        }
      })()
    );
    return;
  }
});
