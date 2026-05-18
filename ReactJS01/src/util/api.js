import axios from "./axios.customize";

const createUserApi = (name, email, password) => {
  const URL_API = "/v1/api/register";
  const data = {
    name,
    email,
    password,
  };
  return axios.post(URL_API, data);
};

const loginApi = (email, password) => {
  const URL_API = "/v1/api/login";
  const data = {
    email,
    password,
  };
  return axios.post(URL_API, data);
};

const getUserApi = () => {
  const URL_API = "/v1/api/user";
  return axios.get(URL_API);
};

const forgotPasswordApi = (email, newPassword) => {
  const URL_API = "/v1/api/forgot-password";
  const data = { email, newPassword };
  return axios.post(URL_API, data);
};

// Product APIs
const getProductsByCategoryApi = (
  category = "Tất cả",
  page = 1,
  limit = 10,
) => {
  const URL_API = "/v1/api/products";
  return axios.get(URL_API, {
    params: { category, page, limit },
  });
};

const getTopSellersApi = (limit = 10) => {
  const URL_API = "/v1/api/products/top-sellers";
  return axios.get(URL_API, {
    params: { limit },
  });
};

const getMostViewedApi = (limit = 10) => {
  const URL_API = "/v1/api/products/most-viewed";
  return axios.get(URL_API, {
    params: { limit },
  });
};

const getCategoriesApi = () => {
  const URL_API = "/v1/api/categories";
  return axios.get(URL_API);
};

const getAllProductsApi = () => {
  const URL_API = "/v1/api/products";
  return axios.get(URL_API);
};

const updateProductViewsApi = (productId) => {
  const URL_API = `/v1/api/products/${productId}/views`;
  return axios.put(URL_API);
};

export {
  createUserApi,
  loginApi,
  getUserApi,
  forgotPasswordApi,
  getProductsByCategoryApi,
  getTopSellersApi,
  getMostViewedApi,
  getCategoriesApi,
  getAllProductsApi,
  updateProductViewsApi,
};
