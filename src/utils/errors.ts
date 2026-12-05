import type { AxiosError } from 'axios';
import type { ApiResponse } from '../types/api';

interface ValidationErrorItem {
  msg?: string;
  message?: string;
}

export function getErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (typeof err === 'string') return err;

  const axiosErr = err as AxiosError<ApiResponse>;
  const data = axiosErr.response?.data;

  if (data?.message) return data.message;

  if (Array.isArray(data?.errors)) {
    const items = data.errors as ValidationErrorItem[];
    const first = items.find((e) => e.msg || e.message);
    if (first?.msg) return first.msg;
    if (first?.message) return first.message;
  }

  if (err instanceof Error && err.message) return err.message;

  return fallback;
}