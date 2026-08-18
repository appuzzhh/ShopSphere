import axios from "axios";

const API_URL = "http://localhost:5298/api/dashboard/stats";

const getToken = () => {
  return localStorage.getItem("token");
};

const getHeaders = () => {
  const token = getToken();

  return token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : {};
};

export const getDashboardStats = async () => {
  try {
    const response = await axios.get(
      API_URL,
      getHeaders()
    );

    return response.data;
  } catch (error) {
    console.error("Dashboard API Error:", error);

    return {
      totalProducts: 0,
      totalOrders: 0,
      totalUsers: 0,
      totalRevenue: 0,
    };
  }
};