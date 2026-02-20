export interface Place {
  id: number;
  project_id: number;
  external_id: number;
  title: string;
  artist_display: string | null;
  image_url: string | null;
  notes: string | null;
  is_visited: boolean;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  start_date: string | null;
  status: "active" | "completed";
  created_at: string;
  updated_at: string;
  places: Place[];
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
  start_date?: string;
  place_external_ids?: number[];
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  start_date?: string;
}

export interface AddPlaceRequest {
  external_id: number;
}

export interface UpdatePlaceRequest {
  notes?: string;
  is_visited?: boolean;
}

export interface ApiError {
  detail: string | { loc: string[]; msg: string; type: string }[];
}
