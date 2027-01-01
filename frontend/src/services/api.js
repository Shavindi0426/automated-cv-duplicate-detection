
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
  },
});

// Check one CV for potential duplicates
export const checkDuplicate = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await API.post(
    "/cvs/check-duplicate",
    formData
  );

  return response.data;
};

// Confirm a pending CV upload
export const confirmUpload = async (pendingId) => {
  const formData = new URLSearchParams();
  formData.append("pending_id", pendingId);

  const response = await API.post(
    "/cvs/confirm-upload",
    formData
  );

  return response.data;
};

// Cancel a pending CV upload
export const cancelUpload = async (pendingId) => {
  const formData = new URLSearchParams();
  formData.append("pending_id", pendingId);

  const response = await API.post(
    "/cvs/cancel-upload",
    formData
  );

  return response.data;
};

// Fetch live dashboard statistics
export const getDashboardStats = async () => {
  const response = await API.get("/dashboard/stats");
  return response.data;
};

// Fetch recent duplicate detection records
export const getRecentDetections = async () => {
  const response = await API.get(
    "/dashboard/recent-detections"
  );

  return response.data;
};

// Export all confirmed CV detection records as CSV
export const exportDuplicateReport = async () => {
  const response = await API.get(
    "/reports/export-csv",
    {
      responseType: "blob",
    }
  );

  return response.data;
};

export default API;
