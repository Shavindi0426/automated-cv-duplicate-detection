
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
  },
});

// Check uploaded CVs for potential duplicates
export const checkDuplicate = async (files) => {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("files", file);
  });

  const response = await API.post(
    "/cvs/check-duplicate",
    formData
  );

  return response.data;
};

// Confirm a pending CV upload
export const confirmUpload = async (pendingId) => {
  const response = await API.post(
    "/cvs/confirm-upload",
    {
      pending_id: pendingId,
    }
  );

  return response.data;
};

// Cancel a pending CV upload
export const cancelUpload = async (pendingId) => {
  const response = await API.post(
    "/cvs/cancel-upload",
    {
      pending_id: pendingId,
    }
  );

  return response.data;
};

// Existing direct upload function
export const uploadCVs = async (files) => {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("files", file);
  });

  const response = await API.post(
    "/cvs/upload",
    formData
  );

  return response.data;
};

export default API;
