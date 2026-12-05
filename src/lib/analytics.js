// Single place to wire a real analytics provider later.
export function track(event, data = {}) {
  window.dataLayer?.push({ event, ...data });
  if (import.meta.env.DEV) console.debug('[analytics]', event, data);
}
