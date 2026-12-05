export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown;
  code?: string;
}

export interface PublicUser {
  id: string | number;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  status?: string;
  auth_provider?: string;
  role_id?: number | null;
  [key: string]: unknown;
}

export interface AuthSessionData {
  publicUserData: PublicUser;
  accessToken: string;
  refreshToken: string;
  userId: string | number;
  email: string;
}

export interface UserProfile {
  id: string | number;
  first_name?: string | null;
  last_name?: string | null;
  email: string;
  phone?: string | null;
  status?: string;
  auth_provider?: string;
  updated_at?: string;
}

export interface UserDocument {
  id: string | number;
  user_id: string | number;
  file_url: string;
  created_at?: string;
  updated_at?: string;
}