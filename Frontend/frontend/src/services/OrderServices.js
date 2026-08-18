import axios from "axios";

const API_URL = "http://localhost:5298/api/orders";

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

const normalizeApiData = (data) => {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.$values)) return data.$values;

  if (Array.isArray(data?.data)) return data.data;

  return [];
};

export const getAllOrders = async () => {
  const response = await axios.get(API_URL, getHeaders());

  return normalizeApiData(response.data);
};

export const getUserOrders = async (userId) => {
  const response = await axios.get(
    `${API_URL}/user/${userId}`,
    getHeaders()
  );

  return normalizeApiData(response.data);
};

export const placeOrder = async (order) => {
  const response = await axios.post(
    API_URL,
    order,
    getHeaders()
  );

  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    { status },
    getHeaders()
  );

  return response.data;
};

export const deleteOrder = async (id) => {
  const response = await axios.delete(
    `${API_URL}/${id}`,
    getHeaders()
  );

  return response.data;
};