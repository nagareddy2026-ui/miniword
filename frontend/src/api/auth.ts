import api from "./axiosInstance";

export const registerUser = async (data: {
  username: string;
  password: string;
}) => {
  const res = await api.post("/auth/register", data);
  return res.data;
};

export const loginUser = async (data: {
  username: string;
  password: string;
}) => {
  const res = await api.post("/auth/login", new URLSearchParams({
    username: data.username,
    password: data.password,
  }));
  return res.data;
};
