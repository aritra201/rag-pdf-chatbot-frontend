import type { ApiResponse, UserProfile } from '../types/api';
import { apiClient } from './client';

export async function fetchProfile() {
  const { data } = await apiClient.get<ApiResponse<UserProfile>>('/user/profile');
  return data;
}