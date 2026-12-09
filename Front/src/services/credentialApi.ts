const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface CreateCredentialPayload {
  passed_at?: string;
  grade?: number;
  student_id?: string;
  course_id?: string;
  issuer?: string;
}

export interface CreateCredentialResponse {
  message: string;
  resultId: string;
  credential: string;
}

export interface VerifyCredentialResponse {
  valid: boolean;
  status?: 'active' | 'revoked';
  message: string;
  credential?: Record<string, unknown>;
}

export interface BackendResultRow {
  id: string;
  grade: number;
  passed_at?: string | null;
  issued_at?: string | null;
  status?: string | null;
  credential_signature?: string | null;
  universities?: {
    id?: string;
    name?: string;
  } | null;
  courses?: {
    id?: string;
    code?: string;
    name?: string;
    ects?: number;
  } | null;
  user?: {
    id?: string;
    full_name?: string;
    role?: string;
  } | null;
}

export async function createSignedCredential(
  payload: CreateCredentialPayload = {}
): Promise<CreateCredentialResponse> {
  const res = await fetch(`${API_BASE_URL}/credentials`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Greška pri kreiranju potvrde na backendu.');
  }
  return data;
}

export async function verifySignedCredential(
  credential: string
): Promise<VerifyCredentialResponse> {
  const res = await fetch(`${API_BASE_URL}/credentials/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  });

  const data = await res.json();
  if (!res.ok && !data.message) {
    throw new Error('Greška pri verifikaciji potvrde na backendu.');
  }
  return data;
}

export async function fetchBackendResults(): Promise<BackendResultRow[]> {
  const res = await fetch(`${API_BASE_URL}/`);
  if (!res.ok) {
    throw new Error('Greška pri dohvaćanju rezultata s backenda.');
  }
  const json = await res.json();
  return Array.isArray(json?.data) ? json.data : [];
}