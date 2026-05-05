import { CatalogData } from "../../types/catalogTypes";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5050";

export const getCatalog = async (): Promise<CatalogData> => {
  const response = await fetch(`${backendUrl}/api/catalog`);

  if (!response.ok) {
    throw new Error("Unable to load menu and dishes");
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Unable to load menu and dishes");
  }

  return result.data;
};
