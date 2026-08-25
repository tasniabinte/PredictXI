import api from "./axios";

// Fetches matches, optionally filtered — e.g. getMatches({ status: "live" })
export const getMatches = async (params = {}) => {
  const { data } = await api.get("/matches", { params });
  return data;
};