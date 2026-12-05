import { useCallback, useEffect, useRef, useState } from 'react';
import * as chatApi from '../../api/chat';
import * as documentsApi from '../../api/documents';
import { Alert } from '../../components/Alert';
import { useAuth } from '../../context/AuthContext';
import type { PublicUser, SimilarityRetrievalResult, UserDocument } from '../../types/api';
import { getErrorMessage } from '../../utils/errors';
import { ChatAvatar } from './ChatAvatar';
import './ChatAvatar.css';
import './ChatPage.css';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  at: number;
  retrieval?: SimilarityRetrievalResult;
};

function displayName(doc: UserDocument, url: string): string {
  if (doc.original_filename) return doc.original_filename;
  return fileNameFromUrl(url);
}

function fileNameFromUrl(url: string): string {
  try {
    const path = new URL(url).pathname;
    const segment = path.split('/').pop() || 'document';
    return decodeURIComponent(segment);
  } catch {
    return 'document';
  }
}

function statusLabel(status?: string): string {
  switch (status) {
    case 'completed':
      return 'Ready';
    case 'processing':
      return 'Processing';
    case 'queued':
      return 'Queued';
    case 'failed':
      return 'Failed';
    default:
      return 'Unknown';
  }
}

function isIndexing(status?: string): boolean {
  return status === 'queued' || status === 'processing';
}

export function ChatPage() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<UserDocument[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Upload a PDF on the right. When its status is Ready, ask questions about your documents here.',
      at: Date.now(),
    },
  ]);
  const [draft, setDraft] = useState('');
  const [listError, setListError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);

  const loadDocuments = useCallback(async (silent = false) => {
    if (!silent) {
      setListError(null);
      setLoadingDocs(true);
    }
    try {
      const res = await documentsApi.listDocuments();
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Could not load documents');
      }
      setDocuments(res.data);
    } catch (err) {
      if (!silent) {
        setListError(getErrorMessage(err, 'Could not load documents'));
      }
    } finally {
      if (!silent) {
        setLoadingDocs(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const hasIndexing = documents.some((d) => isIndexing(d.processing_status));

  useEffect(() => {
    if (!hasIndexing) return;
    const timer = window.setInterval(() => {
      void loadDocuments(true);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [hasIndexing, loadDocuments]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setUploading(true);
    setUploadPercent(0);
    try {
      const res = await documentsApi.uploadDocument(file, setUploadPercent);
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Upload failed');
      }
      setDocuments((prev) => [res.data!, ...prev]);
      setMessages((prev) => [
        ...prev,
        {
          id: `upload-${res.data!.id}`,
          role: 'user',
          text: `Uploaded: ${file.name}`,
          at: Date.now(),
        },
        {
          id: `upload-ack-${res.data!.id}`,
          role: 'assistant',
          text: 'File uploaded and queued for indexing. Status will change to Ready when Qdrant indexing finishes.',
          at: Date.now() + 1,
        },
      ]);
    } catch (err) {
      setUploadError(getErrorMessage(err, 'Upload failed'));
    } finally {
      setUploading(false);
      setUploadPercent(null);
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text, at: Date.now() };
    setDraft('');
    setChatError(null);
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const docId = selectedDocId ? selectedDocId : undefined;
      const res = await chatApi.sendRagMessage(text, docId);
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Chat failed');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.data!.answer,
          at: Date.now(),
          retrieval: res.data!.retrieval?.chunks.length ? res.data!.retrieval : undefined,
        },
      ]);
    } catch (err) {
      const message = getErrorMessage(err, 'Could not get an answer');
      setChatError(message);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: message,
          at: Date.now(),
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  const readyCount = documents.filter((d) => d.processing_status === 'completed').length;

  return (
    <div className="chat-page">
      <section className="chat-thread" aria-label="Chat">
        <ThreadHeader readyCount={readyCount} scoped={Boolean(selectedDocId)} />
        <div className="chat-thread__body">
          {chatError ? (
            <div className="chat-thread__alert">
              <Alert variant="error">{chatError}</Alert>
            </div>
          ) : null}
          <Messages messages={messages} sending={sending} threadEndRef={threadEndRef} user={user} />
        </div>
        <form className="chat-composer" onSubmit={(ev) => void handleSendMessage(ev)}>
          <input
            type="text"
            placeholder={
              readyCount === 0
                ? 'Upload a document and wait until it is Ready…'
                : 'Ask about your documents…'
            }
            value={draft}
            onChange={(ev) => setDraft(ev.target.value)}
            aria-label="Message"
            disabled={sending || readyCount === 0}
          />
          <button type="submit" className="btn btn--primary" disabled={!draft.trim() || sending || readyCount === 0}>
            {sending ? 'Thinking…' : 'Send'}
          </button>
        </form>
      </section>

      <aside className="chat-sidebar" aria-label="Documents">
        <SidebarHead
          uploading={uploading}
          onPick={() => fileInputRef.current?.click()}
          disabled={uploading}
        />
        <p className="sidebar-hint muted">
          {selectedDocId
            ? 'Chat is limited to the selected document. Click again to search all Ready docs.'
            : 'Optional: select one Ready document to scope questions.'}
        </p>
        <input
          ref={fileInputRef}
          type="file"
          className="visually-hidden"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain"
          onChange={(e) => void handleFileChange(e)}
        />
        {uploadError ? <Alert variant="error">{uploadError}</Alert> : null}
        {listError ? (
          <Alert variant="error">
            {listError}{' '}
            <button type="button" className="link-btn" onClick={() => void loadDocuments()}>
              Retry
            </button>
          </Alert>
        ) : null}
        {uploadPercent !== null ? (
          <div className="upload-progress" aria-live="polite">
            <div className="upload-progress__bar" style={{ width: `${uploadPercent}%` }} />
            <span>{uploadPercent}%</span>
          </div>
        ) : null}
        {loadingDocs ? (
          <p className="muted sidebar-muted">Loading documents…</p>
        ) : documents.length === 0 ? (
          <p className="muted sidebar-muted">No documents yet. Upload your first file.</p>
        ) : (
          <ul className="doc-list">
            {documents.map((doc) => {
              const id = String(doc.id);
              const ready = doc.processing_status === 'completed';
              const selected = selectedDocId === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={`doc-list__select${selected ? ' doc-list__select--active' : ''}`}
                    disabled={!ready}
                    onClick={() => setSelectedDocId((prev) => (prev === id ? null : id))}
                    title={ready ? 'Scope chat to this document' : 'Wait until indexing completes'}
                  >
                    <span className="doc-list__title">{displayName(doc, doc.file_url)}</span>
                    <span className={`doc-status doc-status--${doc.processing_status || 'unknown'}`}>
                      {statusLabel(doc.processing_status)}
                    </span>
                  </button>
                  <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="doc-list__open">
                    Open file
                  </a>
                  {doc.created_at ? (
                    <time dateTime={doc.created_at}>{new Date(doc.created_at).toLocaleString()}</time>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </aside>
    </div>
  );
}

function ThreadHeader({ readyCount, scoped }: { readyCount: number; scoped: boolean }) {
  return (
    <header className="chat-thread__header">
      <h1>Chat</h1>
      <p>
        {readyCount === 0
          ? 'Index at least one PDF to enable Q&A.'
          : scoped
            ? `RAG answers scoped to 1 document (${readyCount} Ready in library).`
            : `RAG answers from ${readyCount} indexed document${readyCount === 1 ? '' : 's'}.`}
      </p>
    </header>
  );
}

function Messages({
  messages,
  sending,
  threadEndRef,
  user,
}: {
  messages: ChatMessage[];
  sending: boolean;
  threadEndRef: React.RefObject<HTMLDivElement | null>;
  user: PublicUser | null;
}) {
  return (
    <div className="chat-messages">
      {messages.map((m) => (
        <Bubble key={m.id} role={m.role} text={m.text} retrieval={m.retrieval} user={user} />
      ))}
      {sending ? (
        <Bubble role="assistant" text="Similarity search + generating answer…" user={user} />
      ) : null}
      <div ref={threadEndRef} />
    </div>
  );
}

function Bubble({
  role,
  text,
  retrieval,
  user,
}: {
  role: 'user' | 'assistant';
  text: string;
  retrieval?: SimilarityRetrievalResult;
  user: PublicUser | null;
}) {
  return (
    <div className={`chat-message chat-message--${role}`}>
      <ChatAvatar role={role} user={user} />
      <div className={`chat-bubble chat-bubble--${role}`}>
        <span className="chat-bubble__label">{role === 'user' ? 'You' : 'Assistant'}</span>
        <p>{text}</p>
      {retrieval?.chunks.length ? (
        <details className="retrieval-details">
          <summary>
            Retrieved chunks ({retrieval.chunks.length}) · {retrieval.collectionName}
          </summary>
          <ol className="retrieval-list">
            {retrieval.chunks.map((chunk, i) => (
              <li key={`${chunk.documentId}-${chunk.chunkIndex}-${i}`}>
                <div className="retrieval-list__meta">
                  <span>score {chunk.score.toFixed(4)}</span>
                  <span>
                    {chunk.originalFilename || 'file'} · chunk {chunk.chunkIndex ?? '—'}
                  </span>
                </div>
                <p>{chunk.excerpt}</p>
              </li>
            ))}
          </ol>
        </details>
      ) : null}
      </div>
    </div>
  );
}

function SidebarHead({
  uploading,
  onPick,
  disabled,
}: {
  uploading: boolean;
  onPick: () => void;
  disabled: boolean;
}) {
  return (
    <div className="chat-sidebar__head">
      <h2>Documents</h2>
      <button type="button" className="btn btn--primary btn--sm" onClick={onPick} disabled={disabled}>
        {uploading ? 'Uploading…' : 'Upload'}
      </button>
    </div>
  );
}