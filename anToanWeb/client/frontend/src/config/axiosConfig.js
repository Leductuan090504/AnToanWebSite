import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { jwtDecode } from "jwt-decode";
import { loginSuccess, logoutSuccess } from "../redux/authSlice";
import { useCallback } from "react";
import { BASE_URL } from "./utils";

const useAxiosJWT = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state?.auth?.user);

  const axiosJWT = useCallback(() => {
    const instance = axios.create({
      baseURL: BASE_URL,
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    const handleRefreshToken = async () => {
      try {
        const res = await axios.post(
          `${BASE_URL}/auth/refresh-token`,
          {},
          {
            headers: {
              "Content-Type": "application/json",
            },
            withCredentials: true,
          }
        );
        return res.data;
      } catch (error) {
        throw error;
      }
    };

    instance.interceptors.request.use(
      async (config) => {
        try {
          if (user?.accessToken) {
            // attach access token
            config.headers["Authorization"] = `Bearer ${user.accessToken}`;

            // refresh proactively if expired
            const date = new Date();
            let decodedToken = null;
            try {
              decodedToken = jwtDecode(user.accessToken);
            } catch (e) {
              decodedToken = null;
            }
            if (decodedToken && decodedToken.exp < date.getTime() / 1000) {
              const data = await handleRefreshToken();
              const refreshUser = { ...user, accessToken: data.accessToken };
              dispatch(loginSuccess(refreshUser));
              config.headers["Authorization"] = `Bearer ${data.accessToken}`;
            }
          }
        } catch (e) {
          // fallthrough - request will continue without refreshed token
        }
        return config;
      },
      (err) => Promise.reject(err)
    );

    // response interceptor: try refresh when receiving 401 from protected endpoints
    instance.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (
          error.response &&
          error.response.status === 401 &&
          !originalRequest._retry
        ) {
          originalRequest._retry = true;
          try {
            const data = await handleRefreshToken();
            const refreshUser = { ...user, accessToken: data.accessToken };
            dispatch(loginSuccess(refreshUser));
            originalRequest.headers["Authorization"] = `Bearer ${data.accessToken}`;
            return instance(originalRequest);
          } catch (err) {
            // refresh failed (no cookie, mismatch, or backend down) -> clear auth
            dispatch(logoutSuccess());
            return Promise.reject(err);
          }
        }
        return Promise.reject(error);
      }
    );
    return instance;
  }, [dispatch, user]);
  return axiosJWT;
};

export default useAxiosJWT;
