const CURRENCY = "USD"; // change to suit your market

export const formatPrice = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: CURRENCY }).format(n);

// tz is the business timezone sent by the server, so customers and providers see the same times.
export const formatTime = (iso, tz) =>
  new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", timeZone: tz });

export const formatDateTime = (iso, tz) =>
  new Date(iso).toLocaleString([], {
    weekday: "short", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit", timeZone: tz,
  });

// YYYY-MM-DD in the browser's local timezone
export const todayStr = () => new Intl.DateTimeFormat("en-CA").format(new Date());
