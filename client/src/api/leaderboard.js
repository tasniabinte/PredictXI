import api from "./axios";

export const getLeaderboard = async (limit = 50) => {
  const { data } = await api.get(`/leaderboard?limit=${limit}`);
  return data;
};