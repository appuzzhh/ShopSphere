import axios from "axios";

const API_URL = "http://localhost:5298/products";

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

export const getProducts = async () => {
  const response = await axios.get(API_URL);

  return normalizeApiData(response.data);
};

export const getProductById = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`);

  return response.data;
};

export const addProduct = async (product) => {
  const response = await axios.post(
    API_URL,
    product,
    getHeaders()
  );

  return response.data;
};

export const updateProduct = async (id, product) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    product,
    getHeaders()
  );

  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await axios.delete(
    `${API_URL}/${id}`,
    getHeaders()
  );

  return response.data;
};