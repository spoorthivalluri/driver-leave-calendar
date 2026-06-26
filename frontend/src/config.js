const API_BASE_URL = import.meta.env.VITE_API_URL || (window.location.port === '3000' ? 'http://localhost:5000' : '');
export default API_BASE_URL;
