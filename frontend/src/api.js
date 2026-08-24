// Centralized API configuration supporting both local proxy and deployed cloud URLs
export const API_BASE_URL = import.meta.env.VITE_API_URL 
  ? import.meta.env.VITE_API_URL.replace(/\/$/, '') 
  : '';

export const apiUrl = (path) => `${API_BASE_URL}${path.startsWith('/') ? path : '/' + path}`;
