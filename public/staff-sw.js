/* Shows alerts for the staff app. It keeps no pages or student details on the phone. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let m = {};
  try { m = event.data.json(); } catch { /* An alert must still be shown, or the phone withdraws permission. */ }
  event.waitUntil(self.registration.showNotification(m.title || "Sampurna Staff", {
    body: m.body || "Open the app to see what is new.", tag: m.tag, icon: "/staff/icon-192.png", badge: "/staff/badge-96.png", data: { path: m.path || "/admin" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data.path, self.location.origin).href;
  event.waitUntil((async () => {
    const [open] = await self.clients.matchAll({ type: "window" });
    if (open) {
      try { await open.focus(); return await open.navigate(url); } catch { /* Fall through to a new window. */ }
    }
    return self.clients.openWindow(url);
  })());
});
