import api from "./axios";

export const submitPrediction = async (matchId, predictedHomeScore, predictedAwayScore) => {
  const { data } = await api.post(`/predictions/${matchId}`, {
    predictedHomeScore,
    predictedAwayScore,
  });
  return data;
};

export const getMyPredictionForMatch = async (matchId) => {
  const { data } = await api.get(`/predictions/match/${matchId}`);
  return data; // null if no prediction yet
};

export const getMyPredictions = async () => {
  const { data } = await api.get("/predictions/me");
  return data;
};