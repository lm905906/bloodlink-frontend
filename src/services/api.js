import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// ── Request interceptor: attach JWT if present ──────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response interceptor: normalise errors ──────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message || err.message || "An error occurred";
    return Promise.reject(new Error(message));
  }
);

// ── Donor ────────────────────────────────────────────────────────────────────
export const registerDonor = (data) => api.post("/donors/register", data);
export const getDonorProfile = (id) => api.get(`/donors/${id}`);
export const updateDonorAvailability = (id, available) =>
  api.patch(`/donors/${id}/availability`, { available });
export const getDonorDonationHistory = (id) =>
  api.get(`/donors/${id}/donations`);

// ── Blood Requests ───────────────────────────────────────────────────────────
export const createBloodRequest = (data) => api.post("/requests", data);
export const getAllRequests = (params) => api.get("/requests", { params });
export const getRequestById = (id) => api.get(`/requests/${id}`);
export const updateRequestStatus = (id, status) =>
  api.patch(`/requests/${id}/status`, { status });

// ── Matching ─────────────────────────────────────────────────────────────────
export const findCompatibleDonors = (bloodGroup, city) =>
  api.get("/donors/compatible", { params: { bloodGroup, city } });

export default api;
