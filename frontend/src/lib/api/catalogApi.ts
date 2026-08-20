import axios from "axios";
import { getAuthToken } from "../authClient";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";

const api = axios.create({
    baseURL: backendUrl,
});

api.interceptors.request.use((config) => {
    const token = getAuthToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const getCatalog = async () => {
    const response = await api.get("/api/catalog");
    return response.data.data;
};

export type DishPayload = {
    name: string;
    description: string;
    price: number;
    categoryName: string;
    image: string;
};

export const addDish = async (dishData: DishPayload) => {
    const response = await api.post("/api/catalog", dishData);
    return response.data;
};

export const updateDish = async (id: string, dishData: DishPayload) => {
    const response = await api.put(`/api/catalog/${id}`, dishData);
    return response.data;
};

export const deleteDish = async (id: string) => {
    const response = await api.delete(`/api/catalog/${id}`);
    return response.data;
};
