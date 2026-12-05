// Prefixes a site path such as "/create/" with the folder the site is hosted in
// ("/akshay_3d/" on GitHub Pages). Full URLs are left alone.
export const withBase = (path) => (/^\/(?!\/)/.test(path) ? import.meta.env.BASE_URL + path.slice(1) : path);
