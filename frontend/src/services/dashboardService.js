import api from "./api";

export const getDashboardData = async () => {
  const [datasetsResponse, evaluationsResponse] = await Promise.all([
    api.get("datasets/"),
    api.get("evaluations/"),
  ]);

  return {
    datasets: datasetsResponse.data,
    evaluations: evaluationsResponse.data,
  };
};
