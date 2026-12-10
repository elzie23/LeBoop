import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react';
import type { Role, GradeRecord, CertificateRequest } from '../types';
import {
  createSignedCredential,
  fetchBackendResults,
  revokeCredential,
} from '../services/credentialApi';

interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
}

declare global {
  interface Window {
    ethereum?: Eip1193Provider;
  }
}

export interface Web3ContextType {
  studentId: string | null;
  role: Role | null;
  walletAddress: string | null;
  isSigning: boolean;
  lastError: string | null;
  studentName: string;
  studentIndex: string;
  grades: GradeRecord[];
  certificates: CertificateRequest[];
  isLoading: boolean;
  isDemoMode: boolean;
  refreshData: () => Promise<void>;
  revokeCertificate: (id: string) => Promise<void>;
  loginWithRole: (role: Role) => Promise<void>;
  logout: () => void;
  signMessageWithWallet: (message: string) => Promise<string>;
  signGrade: (gradeId: string) => Promise<void>;
  addAndSignGrade: (
    input: Omit<GradeRecord, 'id' | 'signedByUniversity'>
  ) => Promise<void>;
  requestCertificate: (type: CertificateRequest['type'], purpose: string) => void;
  signCertificate: (certificateId: string) => Promise<void>;
}

const INITIAL_GRADES: GradeRecord[] = [
  {
    id: 'GRD-001',
    courseCode: 'WEB3-401',
    courseName: 'Distribuirani sustavi i Blockchain',
    ects: 6,
    grade: 5,
    professor: 'dr. sc. Marko Horvat',
    date: '2026-11-20',
    signedByUniversity: true,
  },
  {
    id: 'GRD-002',
    courseCode: 'SEC-305',
    courseName: 'Kriptografija i mrežna sigurnost',
    ects: 5,
    grade: 5,
    professor: 'prof. dr. sc. Ana Kovačević',
    date: '2026-11-25',
    signedByUniversity: true,
  },
  {
    id: 'GRD-003',
    courseCode: 'ALG-202',
    courseName: 'Napredne strukture podataka i algoritmi',
    ects: 6,
    grade: 4,
    professor: 'doc. dr. sc. Ivan Babić',
    date: '2026-12-03',
    signedByUniversity: false,
  },
];

const INITIAL_CERTIFICATES: CertificateRequest[] = [
  {
    id: 'CERT-101',
    studentName: 'Luka Marić',
    studentIndex: '1245/23',
    type: 'ERASMUS_TRANSCRIPT',
    purpose: 'Erasmus+ prijava - Sveučilište u Beču',
    status: 'SIGNED',
    issuedAt: '2026-11-18',
    universitySignature:
      '0x71e8c4b290a6f1d358e2c4a6b8d0f213579acebdf0246813579bdf24680123456',
  },
  {
    id: 'CERT-102',
    studentName: 'Luka Marić',
    studentIndex: '1245/23',
    type: 'ENROLLMENT_PROOF',
    purpose: 'Studentski dom i stipendija',
    status: 'PENDING',
    issuedAt: '2026-12-05',
  },
];

const DEMO_WALLETS: Record<'student' | 'admin', string> = {
  student: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
  admin: '0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B',
};

function toHexUtf8(text: string): string {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(text);
  let hex = '0x';
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0');
  }
  return hex;
}

function createFallbackSignature(seed: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = ((h1 ^ h2) >>> 0).toString(16).padStart(8, '0');
  return `0x${part.repeat(16)}`;
}

function signerOrFallback(addr: string | null): string {
  return addr || DEMO_WALLETS.admin;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export const Web3Provider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [role, setRole] = useState<Role | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isSigning, setIsSigning] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [studentName, setStudentName] = useState<string>('Luka Marić');
  const [studentIndex, setStudentIndex] = useState<string>('1245/23');
  const [grades, setGrades] = useState<GradeRecord[]>(INITIAL_GRADES);
  const [certificates, setCertificates] =
    useState<CertificateRequest[]>(INITIAL_CERTIFICATES);

  
const refreshData = useCallback(async () => {
  setIsLoading(true);
  setLastError(null);

  try {
    const rows = await fetchBackendResults();

    setStudentId(rows[0]?.student_id || null);

    if (rows.length === 0) {
      setIsDemoMode(true);
      return;
    }

    setIsDemoMode(false);

    const foundName =
      rows.find((r) => r.user?.role === 'student')?.user?.full_name ||
      rows[0]?.user?.full_name ||
      'Student';

    setStudentName(foundName);

    // Ovdje zadrži svoje postojeće mapiranje
    // rows -> GradeRecord[]
    // rows -> CertificateRequest[]

    const mappedGrades: GradeRecord[] = rows.map((row, idx) => ({
      id: row.id || `GRD-${idx + 1}`,
      courseCode: row.courses?.code || `KOL-${idx + 101}`,
      courseName: row.courses?.name || 'Sveučilišni kolegij',
      ects: Number(row.courses?.ects) || 6,
      grade: Number(row.grade),
      professor: row.user?.full_name || 'Nastavnik Sveučilišta',
      date: row.passed_at || row.issued_at,
      signedByUniversity:
        row.status === 'active' &&
        Boolean(row.credential_signature),
      signatureHash: row.credential_signature || undefined,
    }));

    setGrades(mappedGrades);

    const foundIndex = rows[0]?.id
      ? rows[0].id.slice(0, 8)
      : '1245/23';

    setStudentIndex(foundIndex);

  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Greška pri dohvaćanju podataka';

    setLastError(message);
    setIsDemoMode(true);

  } finally {
    setIsLoading(false);
  }
}, []);

useEffect(() => {
  refreshData();
}, [refreshData]);


  const loginWithRole = useCallback(async (selectedRole: Role) => {
    setLastError(null);
    setRole(selectedRole);

    if (window.ethereum) {
      try {
        const accounts = (await window.ethereum.request({
          method: 'eth_requestAccounts',
        })) as string[];

        if (Array.isArray(accounts) && accounts.length > 0) {
          setWalletAddress(accounts[0]);
          return;
        }
      } catch {
        // Fallback na demo adresu ako korisnik odbije spajanje u MetaMasku
      }
    }

    const fallbackKey: 'student' | 'admin' =
      selectedRole === 'admin' ? 'admin' : 'student';
    setWalletAddress(DEMO_WALLETS[fallbackKey]);
  }, []);

  const logout = useCallback(() => {
    setRole(null);
    setWalletAddress(null);
    setLastError(null);
  }, []);

  const signMessageWithWallet = useCallback(
    async (message: string): Promise<string> => {
      setIsSigning(true);
      setLastError(null);

      try {
        if (window.ethereum) {
          const accounts = (await window.ethereum.request({
            method: 'eth_requestAccounts',
          })) as string[];

          const signer = accounts?.[0] || walletAddress;
          if (signer) {
            if (!walletAddress) {
              setWalletAddress(signer);
            }

            const signature = (await window.ethereum.request({
              method: 'personal_sign',
              params: [toHexUtf8(message), signer],
            })) as string;

            if (typeof signature === 'string' && signature.startsWith('0x')) {
              return signature;
            }
          }
        }

        return createFallbackSignature(`${signerOrFallback(walletAddress)}:${message}`);
      } catch (err: unknown) {
        const messageText =
          err instanceof Error
            ? err.message
            : 'Potpisivanje u novčaniku je otkazano.';
        setLastError(messageText);
        throw new Error(messageText);
      } finally {
        setIsSigning(false);
      }
    },
    [walletAddress]
  );

  const signGrade = useCallback(
    async (gradeId: string) => {
      const target = grades.find((g) => g.id === gradeId);
      if (!target) return;

      const payload = `e-Indeks Ovjera Ocjene | ID: ${target.id} | Kolegij: ${target.courseCode} | Ocjena: ${target.grade} | ECTS: ${target.ects}`;
      await signMessageWithWallet(payload);

      setGrades((prev) =>
        prev.map((g) =>
          g.id === gradeId ? { ...g, signedByUniversity: true } : g
        )
      );
    },
    [grades, signMessageWithWallet]
  );

  const addAndSignGrade = useCallback(
    async (input: Omit<GradeRecord, 'id' | 'signedByUniversity'>) => {
      const id = `GRD-${String(grades.length + 1).padStart(3, '0')}`;
      const payload = `e-Indeks Unos i Ovjera Ocjene | ID: ${id} | Kolegij: ${input.courseCode} | Ocjena: ${input.grade} | ECTS: ${input.ects}`;
      await signMessageWithWallet(payload);

      const newRecord: GradeRecord = {
        ...input,
        id,
        signedByUniversity: true,
      };

      setGrades((prev) => [newRecord, ...prev]);
    },
    [grades.length, signMessageWithWallet]
  );

  const requestCertificate = useCallback(
    (type: CertificateRequest['type'], purpose: string) => {
      const newCert: CertificateRequest = {
        id: `CERT-${Math.floor(100 + Math.random() * 900)}`,
        studentName,
        studentIndex,
        type,
        purpose: purpose.trim(),
        status: 'PENDING',
        issuedAt: new Date().toISOString().slice(0, 10),
      };

      setCertificates((prev) => [newCert, ...prev]);
    },
    [studentName, studentIndex]
  );

  
const signCertificate = useCallback(
  async (certificateId: string) => {
    const cert = certificates.find(
      (c) => c.id === certificateId
    );

    if (!cert) {
      throw new Error('Potvrda nije pronađena');
    }

    setIsSigning(true);
    setLastError(null);

    try {
      const backendResult = await createSignedCredential({
        student_id: 'STUDENT_UUID',
        course_id: 'COURSE_UUID',
        issuer: 'UNIVERSITY_UUID',
        grade: 5,
        passed_at: new Date().toISOString().slice(0, 10),
      });

      if (
        !backendResult.credential ||
        backendResult.status !== 'active'
      ) {
        throw new Error('Potvrda nije uspješno izdana');
      }

      await refreshData();

      setCertificates((prev) =>
        prev.map((c) =>
          c.id === certificateId
            ? {
                ...c,
                status: 'SIGNED',
                issuedAt: new Date().toISOString().slice(0, 10),
                universitySignature: backendResult.credential,
              }
            : c
        )
      );

    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Greška pri izdavanju potvrde';

      setLastError(message);
      throw error;

    } finally {
      setIsSigning(false);
    }
  },
  [certificates, refreshData]
);


const revokeCertificate = useCallback(
  async (id: string) => {
    setIsSigning(true);
    setLastError(null);

    try {
      await revokeCredential(id);

      await refreshData();

      setCertificates((prev) =>
        prev.map((cert) =>
          cert.id === id
            ? { ...cert, status: 'REVOKED' }
            : cert
        )
      );

    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Greška pri opozivu potvrde';

      setLastError(message);
      throw error;

    } finally {
      setIsSigning(false);
    }
  },
  [refreshData]
);

  return (
    <Web3Context.Provider
  value={{
    role,
    walletAddress,
    isSigning,
    lastError,
    studentName,
    studentIndex,
    grades,
    certificates,
    studentId,

    isLoading,
    isDemoMode,
    refreshData,
    revokeCertificate,

    loginWithRole,
    logout,
    signMessageWithWallet,
    signGrade,
    addAndSignGrade,
    requestCertificate,
    signCertificate,
  }}
>
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = (): Web3ContextType => {
  const ctx = useContext(Web3Context);
  if (!ctx) {
    throw new Error(
      'useWeb3 mora biti korišten unutar Web3Provider komponente.'
    );
  }
  return ctx;
};