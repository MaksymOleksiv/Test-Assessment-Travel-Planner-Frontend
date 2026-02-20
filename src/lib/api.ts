import axios, { AxiosError } from "axios";
import type {
  Project,
  CreateProjectRequest,
  UpdateProjectRequest,
  Place,
  AddPlaceRequest,
  UpdatePlaceRequest,
  ApiError,
} from "@/types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    if (error.response) {
      const errorData = error.response.data;
      if (errorData && typeof errorData === "object" && "detail" in errorData) {
        throw errorData;
      }
    } else if (error.request) {
      throw {
        detail: "Cannot connect to server. Please ensure the backend is running.",
      };
    }
    throw error;
  }
);

export const projectsApi = {
  getAll: async (limit = 20, offset = 0): Promise<Project[]> => {
    const response = await api.get<Project[]>("/projects/", {
      params: { limit, offset },
    });
    return response.data;
  },

  getById: async (id: number): Promise<Project> => {
    const response = await api.get<Project>(`/projects/${id}`);
    return response.data;
  },

  create: async (data: CreateProjectRequest): Promise<Project> => {
    const response = await api.post<Project>("/projects/", data);
    return response.data;
  },

  update: async (id: number, data: UpdateProjectRequest): Promise<Project> => {
    const response = await api.patch<Project>(`/projects/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/projects/${id}`);
  },
};

export const placesApi = {
  getAll: async (projectId: number): Promise<Place[]> => {
    const response = await api.get<Place[]>(`/projects/${projectId}/places/`);
    return response.data;
  },

  getById: async (projectId: number, placeId: number): Promise<Place> => {
    const response = await api.get<Place>(
      `/projects/${projectId}/places/${placeId}`
    );
    return response.data;
  },

  add: async (projectId: number, data: AddPlaceRequest): Promise<Place> => {
    const response = await api.post<Place>(
      `/projects/${projectId}/places/`,
      data
    );
    return response.data;
  },

  update: async (
    projectId: number,
    placeId: number,
    data: UpdatePlaceRequest
  ): Promise<Place> => {
    const response = await api.patch<Place>(
      `/projects/${projectId}/places/${placeId}`,
      data
    );
    return response.data;
  },
};

const artInstituteApi = axios.create({
  baseURL: "https://api.artic.edu/api/v1",
  headers: {
    "AIC-User-Agent": "travel-planner (test-app)",
  },
});

export interface ArtworkSearchResult {
  id: number;
  title: string;
  artist_display: string | null;
  image_id: string | null;
  date_display: string | null;
  place_of_origin: string | null;
  medium_display: string | null;
}

export interface ArtworkSearchResponse {
  data: ArtworkSearchResult[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    current_page: number;
    total_pages: number;
  };
  config: {
    iiif_url: string;
  };
}

export const artInstituteApiClient = {
  search: async (query: string, limit = 10): Promise<ArtworkSearchResponse> => {
    const response = await artInstituteApi.get<ArtworkSearchResponse>(
      "/artworks/search",
      {
        params: {
          q: query,
          limit,
          fields: "id,title,artist_display,image_id,date_display,place_of_origin,medium_display",
        },
      }
    );
    return response.data;
  },

  getById: async (id: number): Promise<{ data: ArtworkSearchResult; config: { iiif_url: string } }> => {
    const response = await artInstituteApi.get<{ data: ArtworkSearchResult; config: { iiif_url: string } }>(
      `/artworks/${id}`,
      {
        params: {
          fields: "id,title,artist_display,image_id,date_display,place_of_origin,medium_display",
        },
      }
    );
    return response.data;
  },

  buildImageUrl: (imageId: string, iiifUrl = "https://www.artic.edu/iiif/2"): string => {
    return `${iiifUrl}/${imageId}/full/843,/0/default.jpg`;
  },
};

export default api;
