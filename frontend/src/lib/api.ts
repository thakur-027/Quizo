import axios from "axios";

/**
 * Pre-configured Axios instance.
 * `withCredentials` ensures the session cookie is sent on every request.
 */
const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
