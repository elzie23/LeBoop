
export type Role = 'student' | 'admin' | null;

export interface GradeRecord {
  id: string;
  courseCode: string;
  courseName: string;
  ects: number;
  grade: number;
  date: string;
  professor: string;
  signedByUniversity: boolean;
  signatureHash?: string;
}

export interface CertificateRequest {
  id: string;
  studentName: string;
  studentIndex: string;
  type: 'ERASMUS_TRANSCRIPT' | 'ENROLLMENT_PROOF' | 'BACHELOR_DIPLOMA';
  purpose: string;
  status: 'PENDING' | 'SIGNED' | 'REVOKED';
  issuedAt: string;
  universitySignature?: string;
  ipfsCid?: string;
}

export interface SharedFieldsConfig {
  fullName: boolean;
  studentIndex: boolean;
  gpa: boolean;
  totalEcts: boolean;
  detailedGrades: boolean;
  erasmusCertificates: boolean;
}