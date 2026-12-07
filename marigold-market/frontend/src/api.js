import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api" });

api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem("token");
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

// Turn DRF error payloads into one readable message + a field map
export function parseError(err) {
  const d = err?.response?.data;
  if (!d) return { message: "Cannot reach the server. Is the backend running?", fields: {} };
  if (typeof d === "string") return { message: "Something went wrong.", fields: {} };
  const fields = {};
  Object.entries(d).forEach(([k, v]) => (fields[k] = Array.isArray(v) ? v[0] : String(v)));
  return { message: d.detail || Object.values(fields)[0] || "Request failed.", fields };
}

export const money = (n) => "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export default api;
