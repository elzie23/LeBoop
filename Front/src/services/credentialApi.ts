
const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000';


export interface SharePermissions {
  fullName: boolean;
  studentIndex: boolean;
  gpa: boolean;
  totalEcts: boolean;
  detailedGrades: boolean;
  erasmusCertificates: boolean;
}

export async function createShareLink(data: {
  studentId: string;
  credentialIds: string[];
  permissions: SharePermissions;
}) {
  const response = await fetch(`${API_URL}/shares`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Greška pri kreiranju poveznice');
  }

  return result;
}

export async function fetchSharedCredential(token: string) {
  const response = await fetch(
    `${API_URL}/shares/${encodeURIComponent(token)}`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Greška pri dohvaćanju podataka');
  }

  return result;
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message || `API error: ${response.status}`
    );
  }

  return result as T;
}

export interface BackendResult {
  id: string;
  grade: number;
  student_id: string;
  passed_at: string;
  issued_at: string;
  status: string;
  credential_signature?: string;
  blockchain_tx_hash?: string;
  user?: {
    id: string;
    full_name: string;
    role: string;
  };
  courses?: {
    id: string;
    name: string;
    code?: string;
    ects: number;
  };
}

export interface CreateCredentialInput {
  student_id: string;
  course_id: string;
  issuer: string;
  grade: number;
  passed_at: string;
}

export interface CredentialResponse {
  message: string;
  resultId: string;
  status: string;
  credential: string;
  blockchain: {
    transactionHash: string;
    credentialHash: string;
  };
}

export async function fetchBackendResults(): Promise<BackendResult[]> {
  const result = await apiRequest<{
    data: BackendResult[];
  }>('/');

  return result.data || [];
}

export async function createSignedCredential(
  input: CreateCredentialInput
): Promise<CredentialResponse> {
  return apiRequest<CredentialResponse>('/credentials', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function revokeCredential(id: string) {
  const response = await fetch(
    `http://localhost:3000/credentials/${id}/revoke`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Greška pri opozivu potvrde');
  }

  return result;
}

export async function verifySignedCredential(
  credential: string
): Promise<{
  valid: boolean;
  status?: string;
  signatureValid?: boolean;
  blockchainValid?: boolean;
  message: string;
}> {
  return apiRequest('/credentials/verify', {
    method: 'POST',
    body: JSON.stringify({ credential }),
  });
}
