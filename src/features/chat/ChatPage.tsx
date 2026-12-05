import { useCallback, useEffect, useRef, useState } from 'react';
import * as documentsApi from '../../api/documents';
import { Alert } from '../../components/Alert';
import type { UserDocument } from '../../types/api';
import { getErrorMessage } from '../../utils/errors';
import './ChatPage.css';

function fileNameFromUrl(url: string): string {
  try {
    const path = new URL(url).pathname;
    const segment = path.split('/').pop() || 'document';
    return decodeURIComponent(segment);
  } catch {
    return 'document';
  }
}

export function ChatPage() {
  const [documents, setDocuments] = useState<UserDocument[]>([]);
  const [messages, setMessages] = useState<
    { id: string; role: 'user' | 'assistant'; text: string; at: number }[]
  >([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Upload PDFs or office documents on the right. RAG chat answers will be added here in a later step.',
      at: Date.now(),
    },
  ]);
  const [draft, setDraft] = useState('');
  const [listError, setListError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);

  const loadDocuments = useCallback(async () => {
    setListError(null);
    setLoadingDocs(true);
    try {
      const res = await documentsApi.listDocuments();
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Could not load documents');
      }
      setDocuments(res.data);
    } catch (err) {
      setListError(getErrorMessage(err, 'Could not load documents'));
    } finally {
      setLoadingDocs(false);
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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
          text: 'Document saved. You can ask questions about it once RAG is connected.',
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

  function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;

    setDraft('');
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text, at: Date.now() },
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: 'Chat with your documents is not wired to the API yet. Your message was noted locally.',
        at: Date.now() + 1,
      },
    ]);
  }

  return (
    <div className="chat-page">
      <section className="chat-thread" aria-label="Chat">
        <ThreadHeader />
        <Messages messages={messages} threadEndRef={threadEndRef} />
        <form className="chat-composer" onSubmit={handleSendMessage}>
          <input
            type="text"
            placeholder="Ask about your documents… (coming soon)"
            value={draft}
            onChange={(ev) => setDraft(ev.target.value)}
            aria-label="Message"
          />
          <button type="submit" className="btn btn--primary" disabled={!draft.trim()}>
            Send
          </button>
        </form>
      </section>

      <aside className="chat-sidebar" aria-label="Documents">
        <SidebarHead
          uploading={uploading}
          onPick={() => fileInputRef.current?.click()}
          disabled={uploading}
        />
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
            {documents.map((doc) => (
              <li key={String(doc.id)}>
                <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                  {fileNameFromUrl(doc.file_url)}
                </a>
                {doc.created_at ? (
                  <time dateTime={doc.created_at}>{new Date(doc.created_at).toLocaleString()}</time>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}

function ThreadHeader() {
  return (
    <header className="chat-thread__header">
      <h1>Chat</h1>
      <p>Upload files and prepare for document Q&amp;A.</p>
    </header>
  );
}

function Messages({
  messages,
  threadEndRef,
}: {
  messages: { id: string; role: 'user' | 'assistant'; text: string }[];
  threadEndRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="chat-messages">
      {messages.map((m) => (
        <Bubble key={m.id} role={m.role} text={m.text} />
      ))}
      <div ref={threadEndRef} />
    </div>
  );
}

function Bubble({ role, text }: { role: 'user' | 'assistant'; text: string }) {
  return (
    <div className={`chat-bubble chat-bubble--${role}`}>
      <span className="chat-bubble__label">{role === 'user' ? 'You' : 'Assistant'}</span>
      <p>{text}</p>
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