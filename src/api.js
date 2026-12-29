import axios from "axios";

const API = axios.create({
  baseURL: "https://student-portal-web-application-back-gamma.vercel.app/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the login token to API requests
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default API;