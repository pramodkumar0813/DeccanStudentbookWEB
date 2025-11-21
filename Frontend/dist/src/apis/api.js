import axios from "axios";
import API_ENDPOINTS, { BASE_URL } from "@src/apis/endpoints";
import { store } from '../redux/store';
import { updateTokens } from "../redux/authentication";



const api = axios.create({
  baseURL: BASE_URL,
});

// ------------------- Request Interceptor -------------------
api.interceptors.request.use((config) => {
  const authData = JSON.parse(localStorage.getItem("authData"));
  if (authData?.accessToken) {
    config.headers.Authorization = `Bearer ${authData.accessToken}`;
  }
  return config;
});

// ------------------- Refresh Logic -------------------
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

// ------------------- Response Interceptor -------------------
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      console.log("401 received, attempting refresh...");

      const authData = JSON.parse(localStorage.getItem("authData"));
      if (!authData?.refreshToken) {
        console.log("No refresh token available.");
        return Promise.reject({ message: "No refresh token available", originalError: error });
      }

      if (isRefreshing) {
        console.log("Already refreshing, queueing request...");
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            console.log("Retrying queued request with new token:", token);
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        console.log("Sending refresh token request...");
        const res = await axios.post(API_ENDPOINTS.AUTH.REFRESH, {
          refresh: authData.refreshToken,
        });
        console.log("Refresh response:", res.data);

        const newAccess = res.data.data?.access;
        const newRefresh = res.data.data?.refresh;

        console.log("Refresh response received:");
        console.log("New access token:", newAccess);
        console.log("New refresh token:", newRefresh);

        const newAuthData = {
          ...authData,
          accessToken: newAccess,
          refreshToken: newRefresh || authData.refreshToken,
        };


        console.log("Saving updated tokens to localStorage:", newAuthData);
        localStorage.setItem("authData", JSON.stringify(newAuthData));

        console.log("Updating Redux store with new tokens");
        store.dispatch(updateTokens({
          accessToken: newAccess,
          refreshToken: newRefresh || authData.refreshToken
        }));

        processQueue(null, newAccess);
        isRefreshing = false;


        console.log("Retrying original request with new access token");
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return api(originalRequest);

      } catch (err) {
        console.error("Refresh failed:", err);
        processQueue(err, null);
        isRefreshing = false;
        // store.dispatch({ type: "auth/logout" });
        return Promise.reject({ message: "Token refresh failed", originalError: err });
      }
    }

    return Promise.reject(error);
  }
);

export default api;
