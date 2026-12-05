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

export type DocumentProcessingStatus = 'queued' | 'processing' | 'completed' | 'failed';

export interface UserDocument {
  id: string | number;
  user_id: string | number;
  file_url: string;
  original_filename?: string | null;
  mime_type?: string | null;
  processing_status?: DocumentProcessingStatus;
  queue_job_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface RagChatSource {
  documentId: string;
  chunkIndex: number | null;
  score: number;
  excerpt: string;
  originalFilename: string | null;
}

export interface RetrievedChunk {
  documentId: string;
  chunkIndex: number | null;
  score: number;
  content: string;
  excerpt: string;
  originalFilename: string | null;
  fileUrl: string | null;
  metadata: Record<string, unknown>;
}

export interface SimilarityRetrievalResult {
  query: string;
  topK: number;
  collectionName: string;
  aiProvider: string;
  chunks: RetrievedChunk[];
}

export interface RagChatResult {
  answer: string;
  sources: RagChatSource[];
  retrieval: SimilarityRetrievalResult;
  aiProvider: string;
}