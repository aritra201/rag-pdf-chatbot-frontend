import type { ApiResponse, UserDocument } from '../types/api';
import { apiClient } from './client';

export async function listDocuments() {
  const { data } = await apiClient.get<ApiResponse<UserDocument[]>>('/documents/');
  return data;
}

export async function uploadDocument(file: File, onProgress?: (percent: number) => void) {
  const form = new FormData();
  form.append('file', file);

  const { data } = await apiClient.post<ApiResponse<UserDocument>>('/documents/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (event) => {
      if (!onProgress || !event.total) return;
      onProgress(Math.round((event.loaded / event.total) * 100));
    },
  });
  return data;
}