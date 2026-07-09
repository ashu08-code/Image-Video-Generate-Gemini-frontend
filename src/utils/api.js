// API URL helper
const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export const getApiUrl = (path) => {
  // Remove leading slash if present
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  
  // In development with proxy or production with same domain
  if (!API_BASE_URL) {
    return `/${cleanPath}`;
  }
  
  // Production with different domain
  return `${API_BASE_URL}/${cleanPath}`;
};

export default getApiUrl;
