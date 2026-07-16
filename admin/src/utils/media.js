const SERVER_ROOT = (import.meta.env.VITE_SOCKET_URL || "http://localhost:5000").replace(/\/$/, "");

export function resolveImageUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path) || path.startsWith("data:")) return path;
  return `${SERVER_ROOT}${path.startsWith("/") ? "" : "/"}${path}`;
}
