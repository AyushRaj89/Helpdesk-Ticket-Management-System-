import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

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

export const authService = {
  login: async (credentials) => {
    const response = await API.post("/auth/login", credentials);
    return response.data;
  },
  register: async (userData) => {
    const response = await API.post("/auth/register", userData);
    return response.data;
  },
};

export const userService = {
  getAllUsers: async () => {
    const response = await API.get("/users");
    return response.data;
  },
  getUserById: async (id) => {
    const response = await API.get(`/users/${id}`);
    return response.data;
  },
  updateUserRole: async (id, role) => {
    const response = await API.put(`/users/${id}/role`, { role });
    return response.data;
  },
};

export const ticketService = {
  getTickets: async () => {
    const response = await API.get("/tickets");
    return response.data;
  },
  createTicket: async (ticketData) => {
    const response = await API.post("/tickets", ticketData);
    return response.data;
  },
  assignTicket: async (ticketId, agentId) => {
    const response = await API.put(`/tickets/${ticketId}/assign`, { agentId });
    return response.data;
  },
  updateTicketStatus: async (ticketId, status) => {
    const response = await API.put(`/tickets/${ticketId}/status`, { status });
    return response.data;
  },
};

export default API;
