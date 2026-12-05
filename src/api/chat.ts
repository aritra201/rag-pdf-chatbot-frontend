import type { ApiResponse, RagChatResult, SimilarityRetrievalResult } from '../types/api';
import { apiClient } from './client';

/** Retrieval phase only: embed query + Qdrant similarity search. */
export async function retrieveRagChunks(
  message: string,
  documentId?: string | number | null,
  topK?: number
) {
  const { data } = await apiClient.post<ApiResponse<SimilarityRetrievalResult>>('/chat/retrieve', {
    message,
    document_id: documentId ?? undefined,
    top_k: topK,
  });
  return data;
}

export async function sendRagMessage(message: string, documentId?: string | number | null) {
  const { data } = await apiClient.post<ApiResponse<RagChatResult>>('/chat', {
    message,
    document_id: documentId ?? undefined,
  });
  return data;
}