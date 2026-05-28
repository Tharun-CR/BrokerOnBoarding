import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? '';

const instance = axios.create({
  baseURL,
  withCredentials: false,
});

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Only 401 means "session is dead". Several backend modules legitimately
// return 403 for business reasons (e.g. Module 4 blocks deleting a closed
// AML escalation; Module 7 blocks consent edits in some cases). Treating
// every 403 as a logout was wrongly bouncing users mid-flow — including
// after a successful profile save, when a downstream wizard query happened
// to hit one of those module-level 403s. Backends correctly return 401
// (HttpStatusEntryPoint in SecurityConfig) when the JWT is missing or
// expired, so 401-only is sufficient.
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      typeof window !== 'undefined' &&
      window.location.pathname !== '/login'
    ) {
      try {
        localStorage.removeItem('authToken');
        localStorage.removeItem('authUser');
      } catch {
        // ignore
      }
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export default instance;
