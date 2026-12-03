const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  // When running inside a normal web browser, prefer relative paths
  // to avoid CORS and authentication redirect issues
  if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
    if (!API_BASE_URL || API_BASE_URL === window.location.origin) {
      return normalizedPath;
    }
  }

  if (!API_BASE_URL) return normalizedPath;
  return `${API_BASE_URL}${normalizedPath}`;
}
