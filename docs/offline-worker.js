// Only handle navigation to this app's entry point. Tenant API and authenticated
// responses never enter CacheStorage. The offline document polls for recovery.
const entry = new URL('./', self.registration.scope);

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.mode !== 'navigate' || url.origin !== entry.origin ||
      ![entry.pathname, entry.pathname + 'index.html'].includes(url.pathname)) return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>UnSpot Display</title></head>' +
    '<body style="background:#262831;color:white;font:24px system-ui;display:grid;place-content:center;min-height:95vh"><main><strong>UnSpot Display</strong><p role="status"></p></main>' +
    '<script>const language = navigator.language.split("-")[0]; document.documentElement.lang = ["ru","de"].includes(language) ? language : "en";' +
    'document.querySelector("p").textContent = ({ru:"Нет связи. Ожидаем подключения…",de:"Offline. Verbindung wird wiederhergestellt…"})[language] || "Offline. Waiting for a connection…";' +
    'let checking=false;async function recover(){if(checking)return;checking=true;try{const r=await fetch("index.html",{cache:"no-store"});if(r.ok)location.reload()}catch{}finally{checking=false}}' +
    'addEventListener("online",recover);setInterval(recover,15000);recover()</script></body></html>',
    {headers: {'Content-Type': 'text/html;charset=utf-8','Cache-Control':'no-store'}}
  )));
});
