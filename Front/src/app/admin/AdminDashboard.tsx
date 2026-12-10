import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useWeb3 } from '../../context/Web3Context';
import type { AdminOutletContext } from './AdminLayout';
import {
  BookOpen,
  Calendar,
  Lock,
  Unlock,
  FileSignature,
  CheckCircle2,
  Trophy,
  Award,
  Users,
  AlertCircle,
} from 'lucide-react';

interface ExamSession {
  id: string;
  courseCode: string;
  courseName: string;
  professor: string;
  ects: number;
  termName: string;
  examDate: string;
  locked: boolean;
  certifiedByRegistry: boolean;
  registrySignature?: string;
}

interface StudentEnrollment {
  id: string;
  studentName: string;
  studentIndex: string;
  courseCode: string;
  termId: string;
  grade?: number; // 1 - 5
  passed: boolean;
}

interface RankedStudent {
  studentIndex: string;
  studentName: string;
  average: number;
  totalEcts: number;
  award?: 'Rektorova nagrada' | 'Dekanova nagrada';
}

const INITIAL_TERMS: ExamSession[] = [
  {
    id: 'TERM-2026-W1',
    courseCode: 'WEB3-401',
    courseName: 'Distribuirani sustavi i Blockchain',
    professor: 'dr. sc. Marko Horvat',
    ects: 6,
    termName: 'Zimski rok — I. termin',
    examDate: '2026-12-02',
    locked: false,
    certifiedByRegistry: false,
  },
  {
    id: 'TERM-2026-W2',
    courseCode: 'SEC-305',
    courseName: 'Kriptografija i mrežna sigurnost',
    professor: 'prof. dr. sc. Ana Kovačević',
    ects: 5,
    termName: 'Zimski rok — I. termin',
    examDate: '2026-12-04',
    locked: true,
    certifiedByRegistry: false,
  },
  {
    id: 'TERM-2026-W3',
    courseCode: 'ALG-202',
    courseName: 'Napredne strukture podataka i algoritmi',
    professor: 'doc. dr. sc. Ivan Babić',
    ects: 6,
    termName: 'Zimski rok — I. termin',
    examDate: '2026-12-07',
    locked: true,
    certifiedByRegistry: true,
    registrySignature: '0x9a4c1e8b27f30d654e1a8c3b5d7f902468acebdf13579bdf0246813579acebd',
  },
];

const INITIAL_ENROLLMENTS: StudentEnrollment[] = [
  {
    id: 'ENR-1',
    studentName: 'Luka Marić',
    studentIndex: '1245/23',
    courseCode: 'WEB3-401',
    termId: 'TERM-2026-W1',
    grade: 5,
    passed: true,
  },
  {
    id: 'ENR-2',
    studentName: 'Maja Kovačić',
    studentIndex: '1198/23',
    courseCode: 'WEB3-401',
    termId: 'TERM-2026-W1',
    passed: true,
  },
  {
    id: 'ENR-3',
    studentName: 'Ivan Horvat',
    studentIndex: '1310/23',
    courseCode: 'WEB3-401',
    termId: 'TERM-2026-W1',
    grade: 4,
    passed: true,
  },
  {
    id: 'ENR-4',
    studentName: 'Luka Marić',
    studentIndex: '1245/23',
    courseCode: 'SEC-305',
    termId: 'TERM-2026-W2',
    grade: 4,
    passed: true,
  },
  {
    id: 'ENR-5',
    studentName: 'Maja Kovačić',
    studentIndex: '1198/23',
    courseCode: 'SEC-305',
    termId: 'TERM-2026-W2',
    grade: 5,
    passed: true,
  },
  {
    id: 'ENR-6',
    studentName: 'Ivan Horvat',
    studentIndex: '1310/23',
    courseCode: 'SEC-305',
    termId: 'TERM-2026-W2',
    grade: 3,
    passed: true,
  },
  {
    id: 'ENR-7',
    studentName: 'Luka Marić',
    studentIndex: '1245/23',
    courseCode: 'ALG-202',
    termId: 'TERM-2026-W3',
    grade: 4,
    passed: true,
  },
  {
    id: 'ENR-8',
    studentName: 'Maja Kovačić',
    studentIndex: '1198/23',
    courseCode: 'ALG-202',
    termId: 'TERM-2026-W3',
    grade: 5,
    passed: true,
  },
];

const styles = `
  .admin-dash {
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  .admin-dash-top {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
  }

  .admin-dash-title {
    font-size: clamp(1.5rem, 2.5vw, 1.9rem);
    font-weight: 800;
    letter-spacing: -0.025em;
    color: #ffffff;
    margin: 0;
  }

  .admin-dash-subtitle {
    font-size: 0.9rem;
    color: #94a3b8;
    margin: 0.35rem 0 0;
  }

  .admin-banner {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.85rem 1.1rem;
    border-radius: 0.9rem;
    font-size: 0.84rem;
    font-weight: 500;
  }

  .admin-banner--info {
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #6ee7b7;
  }

  .admin-banner--error {
    background: rgba(244, 63, 94, 0.12);
    border: 1px solid rgba(244, 63, 94, 0.35);
    color: #fda4af;
  }

  .admin-banner-icon {
    width: 17px;
    height: 17px;
    flex-shrink: 0;
  }

  /* Grid kolegija i rokova */
  .terms-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
  }

  @media (max-width: 980px) {
    .terms-grid {
      grid-template-columns: 1fr;
    }
  }

  .term-card {
    padding: 1.3rem;
    border-radius: 1.15rem;
    background: rgba(15, 23, 42, 0.78);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(51, 65, 85, 0.75);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1rem;
    cursor: pointer;
    text-align: left;
    transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  }

  .term-card:hover {
    transform: translateY(-3px);
    border-color: rgba(148, 163, 184, 0.5);
  }

  .term-card.is-selected {
    border-color: rgba(16, 185, 129, 0.75);
    box-shadow: 0 16px 34px -16px rgba(16, 185, 129, 0.28);
  }

  .term-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .term-code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.78rem;
    font-weight: 700;
    color: #34d399;
    background: rgba(16, 185, 129, 0.12);
    border: 1px solid rgba(52, 211, 153, 0.28);
    padding: 0.22rem 0.55rem;
    border-radius: 0.45rem;
  }

  .term-status {
    display: inline-flex;
    align-items: center;
    gap: 0.32rem;
    font-size: 0.72rem;
    font-weight: 700;
    padding: 0.24rem 0.6rem;
    border-radius: 9999px;
  }

  .term-status--open {
    color: #fbbf24;
    background: rgba(245, 158, 11, 0.12);
    border: 1px solid rgba(245, 158, 11, 0.3);
  }

  .term-status--locked {
    color: #93c5fd;
    background: rgba(59, 130, 246, 0.14);
    border: 1px solid rgba(96, 165, 250, 0.35);
  }

  .term-status--certified {
    color: #34d399;
    background: rgba(16, 185, 129, 0.14);
    border: 1px solid rgba(52, 211, 153, 0.35);
  }

  .term-status-icon {
    width: 12px;
    height: 12px;
  }

  .term-course-name {
    font-size: 1rem;
    font-weight: 700;
    color: #ffffff;
    margin: 0.65rem 0 0.25rem;
  }

  .term-meta {
    font-size: 0.8rem;
    color: #94a3b8;
    margin: 0;
  }

  .term-date-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 0.75rem;
    border-top: 1px solid rgba(51, 65, 85, 0.55);
    font-size: 0.78rem;
    color: #cbd5e1;
  }

  .term-date-left {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    color: #94a3b8;
  }

  .term-date-icon {
    width: 14px;
    height: 14px;
    color: #34d399;
  }

  /* Glavne sekcije kartica */
  .admin-panel-card {
    padding: 1.6rem;
    border-radius: 1.25rem;
    background: rgba(15, 23, 42, 0.8);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(51, 65, 85, 0.75);
    box-shadow: 0 20px 42px -22px rgba(2, 6, 23, 0.88);
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .admin-panel-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .admin-panel-title-group {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .admin-panel-icon {
    width: 20px;
    height: 20px;
    color: #34d399;
  }

  .admin-panel-title {
    font-size: 1.1rem;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }

  .admin-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.6rem 1.05rem;
    border-radius: 0.75rem;
    font-size: 0.84rem;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid transparent;
    transition: all 0.2s ease;
  }

  .admin-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .admin-btn--lock {
    background: rgba(245, 158, 11, 0.14);
    border-color: rgba(251, 191, 36, 0.4);
    color: #fbbf24;
  }

  .admin-btn--lock:hover:not(:disabled) {
    background: rgba(245, 158, 11, 0.24);
    transform: translateY(-1px);
  }

  .admin-btn--certify {
    background: linear-gradient(135deg, #059669, #10b981);
    border-color: rgba(110, 231, 183, 0.45);
    color: #ffffff;
    box-shadow: 0 10px 24px -8px rgba(16, 185, 129, 0.55);
  }

  .admin-btn--certify:hover:not(:disabled) {
    filter: brightness(1.07);
    transform: translateY(-1px);
  }

  .admin-btn-icon {
    width: 15px;
    height: 15px;
  }

  /* Tablice */
  .admin-table-wrap {
    overflow-x: auto;
    border-radius: 0.95rem;
    border: 1px solid rgba(51, 65, 85, 0.7);
    background: rgba(2, 6, 23, 0.65);
  }

  .admin-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    min-width: 640px;
  }

  .admin-thead tr {
    border-bottom: 1px solid rgba(51, 65, 85, 0.75);
    background: rgba(15, 23, 42, 0.75);
  }

  .admin-th {
    padding: 0.85rem 1rem;
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #94a3b8;
    white-space: nowrap;
  }

  .admin-tbody tr {
    border-bottom: 1px solid rgba(51, 65, 85, 0.45);
    transition: background-color 0.18s ease;
  }

  .admin-tbody tr:last-child {
    border-bottom: none;
  }

  .admin-tbody tr:hover {
    background: rgba(30, 41, 59, 0.42);
  }

  .admin-td {
    padding: 0.85rem 1rem;
    font-size: 0.88rem;
    color: #e2e8f0;
    vertical-align: middle;
  }

  .admin-grade-select {
    padding: 0.42rem 0.65rem;
    border-radius: 0.55rem;
    background: rgba(15, 23, 42, 0.95);
    border: 1px solid rgba(71, 85, 105, 0.85);
    color: #ffffff;
    font-size: 0.85rem;
    font-weight: 700;
    cursor: pointer;
    outline: none;
  }

  .admin-grade-select:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }

  .admin-grade-select:focus {
    border-color: #10b981;
  }

  .admin-grade-pill {
    display: inline-block;
    padding: 0.25rem 0.65rem;
    border-radius: 0.5rem;
    background: rgba(30, 41, 59, 0.9);
    border: 1px solid rgba(71, 85, 105, 0.65);
    font-weight: 800;
    color: #ffffff;
  }

  .admin-sig-text {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.76rem;
    color: #34d399;
    max-width: 240px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* Rangiranje studenata (Rektorova & Dekanova nagrada) */
  .ranking-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
  }

  @media (max-width: 900px) {
    .ranking-grid {
      grid-template-columns: 1fr;
    }
  }

  .rank-card {
    padding: 1.25rem;
    border-radius: 1.1rem;
    background: rgba(2, 6, 23, 0.78);
    border: 1px solid rgba(51, 65, 85, 0.75);
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .rank-card--rector {
    border-color: rgba(250, 204, 21, 0.5);
    box-shadow: 0 14px 30px -16px rgba(250, 204, 21, 0.22);
  }

  .rank-card--dean {
    border-color: rgba(99, 102, 241, 0.5);
    box-shadow: 0 14px 30px -16px rgba(99, 102, 241, 0.22);
  }

  .rank-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .rank-pos {
    font-size: 0.8rem;
    font-weight: 800;
    color: #94a3b8;
  }

  .rank-award-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.72rem;
    font-weight: 700;
    padding: 0.24rem 0.6rem;
    border-radius: 9999px;
  }

  .rank-award-badge--rector {
    color: #fde047;
    background: rgba(250, 204, 21, 0.14);
    border: 1px solid rgba(250, 204, 21, 0.35);
  }

  .rank-award-badge--dean {
    color: #a5b4fc;
    background: rgba(99, 102, 241, 0.16);
    border: 1px solid rgba(129, 140, 248, 0.38);
  }

  .rank-award-icon {
    width: 13px;
    height: 13px;
  }

  .rank-student-name {
    font-size: 1.05rem;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }

  .rank-student-index {
    font-size: 0.78rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    color: #94a3b8;
    margin: 0;
  }

  .rank-metrics {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding-top: 0.65rem;
    border-top: 1px solid rgba(51, 65, 85, 0.55);
  }

  .rank-avg {
    font-size: 1.45rem;
    font-weight: 800;
    color: #34d399;
  }

  .rank-ects {
    font-size: 0.8rem;
    color: #cbd5e1;
    font-weight: 600;
  }

  .cert-req-list {
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
  }

  .cert-req-item {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.9rem 1rem;
    border-radius: 0.85rem;
    background: rgba(2, 6, 23, 0.75);
    border: 1px solid rgba(51, 65, 85, 0.7);
  }

  .cert-req-title {
    font-size: 0.9rem;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }

  .cert-req-sub {
    font-size: 0.78rem;
    color: #94a3b8;
    margin: 0.2rem 0 0;
  }
`;


export const AdminDashboard: React.FC = () => {
  const { adminSubRole } = useOutletContext<AdminOutletContext>();
  const {
    signMessageWithWallet,
    signGrade,
    certificates,
    signCertificate,
    grades: studentPortalGrades,
    isSigning,
    lastError,
  } = useWeb3();

const [terms, setTerms] = useState<ExamSession[]>(() =>
  INITIAL_TERMS.map((term) => ({
    ...term,
    locked: adminSubRole === 'registry' ? true : term.locked,
  }))
);
const [enrollments, setEnrollments] = useState<StudentEnrollment[]>(() =>
  INITIAL_ENROLLMENTS.map((enrollment) => {
    if (
      adminSubRole === 'registry' &&
      enrollment.studentIndex === '1198/23' &&
      enrollment.courseCode === 'WEB3-401'
    ) {
      return {
        ...enrollment,
        grade: 5,
        passed: true,
      };
    }

    return enrollment;
  })
);
  const [selectedTermId, setSelectedTermId] = useState<string>(INITIAL_TERMS[0].id);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const selectedTerm = useMemo(
    () => terms.find((t) => t.id === selectedTermId) || terms[0],
    [terms, selectedTermId]
  );

  const termStudents = useMemo(
    () => enrollments.filter((e) => e.termId === selectedTerm.id),
    [enrollments, selectedTerm.id]
  );

  // Rangiranje studenata po prosjeku ocjena za Rektorovu i Dekanovu nagradu
  const studentRanking = useMemo<RankedStudent[]>(() => {
    const map = new Map<
      string,
      { studentName: string; studentIndex: string; gradesSum: number; count: number; totalEcts: number }
    >();

    for (const enr of enrollments) {
      const term = terms.find((t) => t.id === enr.termId);
      const ects = term ? term.ects : 5;
      const existing = map.get(enr.studentIndex);

      if (!existing) {
        map.set(enr.studentIndex, {
          studentName: enr.studentName,
          studentIndex: enr.studentIndex,
          gradesSum: enr.grade || 0,
          count: 1,
          totalEcts: enr.passed ? ects : 0,
        });
      } else {
        existing.gradesSum += enr.grade || 0;
        existing.count += 1;
        if (enr.passed) existing.totalEcts += ects;
      }
    }

    const sorted = Array.from(map.values())
      .map((item) => ({
        studentIndex: item.studentIndex,
        studentName: item.studentName,
        average: Number((item.gradesSum / item.count).toFixed(2)),
        totalEcts: item.totalEcts,
      }))
      .sort((a, b) => b.average - a.average || b.totalEcts - a.totalEcts);

    return sorted.map((student, idx) => {
      let award: RankedStudent['award'];
      if (idx === 0 && student.average >= 4.5) {
        award = 'Rektorova nagrada';
      } else if (student.average >= 4.5) {
        award = 'Dekanova nagrada';
      }
      return { ...student, award };
    });
  }, [enrollments, terms]);

  const handleGradeChange = (enrollmentId: string, newGrade: number) => {
    if (selectedTerm.locked) return;
    setStatusMessage(null);
    setEnrollments((prev) =>
      prev.map((row) =>
        row.id === enrollmentId
          ? { ...row, grade: newGrade, passed: newGrade >= 2 }
          : row
      )
    );
  };

  // Profesor zaključava ispitni rok -> ocjene se zaključavaju i idu na ovjeru referadi
  const handleLockTerm = async (termId: string) => {
    const target = terms.find((t) => t.id === termId);
    if (!target || target.locked) return;

    setStatusMessage(null);
    try {
      await signMessageWithWallet(
        `Zaključavanje ispitnog roka | Rok: ${target.id} | Kolegij: ${target.courseCode}`
      );
      setTerms((prev) =>
        prev.map((t) => (t.id === termId ? { ...t, locked: true } : t))
      );
      setStatusMessage(
        `Ispitni rok "${target.termName}" za ${target.courseCode} je zaključan i poslan referadi na digitalnu ovjeru.`
      );
    } catch {
      // Greška je već zabilježena u lastError
    }
  };

  // Referada digitalno potpisuje zaključani rok i ovjerava ocjene studentima
  const handleCertifyTermByRegistry = async (termId: string) => {
    const target = terms.find((t) => t.id === termId);
    if (!target || !target.locked || target.certifiedByRegistry) return;

    setStatusMessage(null);
    try {
      const signature = await signMessageWithWallet(
        `Referada Digitalna Ovjera Roka | Rok: ${target.id} | Kolegij: ${target.courseCode}`
      );

      setTerms((prev) =>
        prev.map((t) =>
          t.id === termId
            ? { ...t, certifiedByRegistry: true, registrySignature: signature }
            : t
        )
      );

      // Sinkroniziraj ovjeru na odgovarajući kolegij u studentskom e-indeksu
      const matchingGrades = studentPortalGrades.filter(
        (g) => g.courseCode === target.courseCode && !g.signedByUniversity
      );
      for (const g of matchingGrades) {
        await signGrade(g.id);
      }

      setStatusMessage(
        `Referada je digitalno ovjerila rok za ${target.courseCode}. Potvrde i ocjene su sada ovjerene i dostupne studentima.`
      );
    } catch {
      // Greška je već zabilježena u lastError
    }
  };

  const handleSignCertificateRequest = async (certId: string) => {
    setStatusMessage(null);
    try {
      await signCertificate(certId);
      setStatusMessage(`Zahtjev za potvrdu ${certId} je digitalno potpisan i dostupan studentu.`);
    } catch {
      // Greška je već zabilježena u lastError
    }
  };

  return (
    <div className="admin-dash">
      <style>{styles}</style>

      <div className="admin-dash-top">
        <div>
          <h1 className="admin-dash-title">
            {adminSubRole === 'professor'
              ? 'Profesorski radni prostor — Kolegiji i Ispitni rokovi'
              : 'Studentska referada — Ovjera rokova, Potvrde i Rang-lista'}
          </h1>
          <p className="admin-dash-subtitle">
            {adminSubRole === 'professor'
              ? 'Upravljaj svojim kolegijima, upisuj ocjene studentima i zaključaj rok kada završiš unos.'
              : 'Pregled svih rokova, digitalna ovjera zaključanih ocjena i zahtjeva te rangiranje za Rektorovu i Dekanovu nagradu.'}
          </p>
        </div>
      </div>

      {statusMessage && (
        <div className="admin-banner admin-banner--info">
          <CheckCircle2 className="admin-banner-icon" />
          <span>{statusMessage}</span>
        </div>
      )}

      {lastError && (
        <div className="admin-banner admin-banner--error">
          <AlertCircle className="admin-banner-icon" />
          <span>{lastError}</span>
        </div>
      )}

      {/* Kolegiji i ispitni rokovi */}
      <div className="terms-grid">
        {terms.map((term) => {
          const isSelected = term.id === selectedTerm.id;
          return (
            <button
              key={term.id}
              type="button"
              onClick={() => setSelectedTermId(term.id)}
              className={`term-card ${isSelected ? 'is-selected' : ''}`}
            >
              <div>
                <div className="term-card-head">
                  <span className="term-code">{term.courseCode}</span>
                  {term.certifiedByRegistry ? (
                    <span className="term-status term-status--certified">
                      <CheckCircle2 className="term-status-icon" />
                      <span>Ovjereno (Referada)</span>
                    </span>
                  ) : term.locked ? (
                    <span className="term-status term-status--locked">
                      <Lock className="term-status-icon" />
                      <span>Zaključan rok</span>
                    </span>
                  ) : (
                    <span className="term-status term-status--open">
                      <Unlock className="term-status-icon" />
                      <span>Otvoren rok</span>
                    </span>
                  )}
                </div>

                <h2 className="term-course-name">{term.courseName}</h2>
                <p className="term-meta">
                  {term.professor} • {term.ects} ECTS
                </p>
              </div>

              <div className="term-date-row">
                <span className="term-date-left">
                  <Calendar className="term-date-icon" />
                  <span>{term.termName}</span>
                </span>
                <span>{term.examDate}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Studenti na odabranom kolegiju / roku + akcije Profesora i Referade */}
      <div className="admin-panel-card">
        <div className="admin-panel-header">
          <div className="admin-panel-title-group">
            <Users className="admin-panel-icon" />
            <h2 className="admin-panel-title">
              Studenti na kolegiju {selectedTerm.courseCode} — {selectedTerm.termName}
            </h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            {adminSubRole === 'professor' && !selectedTerm.locked && (
              <button
                type="button"
                disabled={isSigning}
                onClick={() => handleLockTerm(selectedTerm.id)}
                className="admin-btn admin-btn--lock"
              >
                <Lock className="admin-btn-icon" />
                <span>Zaključaj ispitni rok</span>
              </button>
            )}

            {adminSubRole === 'registry' &&
              selectedTerm.locked &&
              !selectedTerm.certifiedByRegistry && (
                <button
                  type="button"
                  disabled={isSigning}
                  onClick={() => handleCertifyTermByRegistry(selectedTerm.id)}
                  className="admin-btn admin-btn--certify"
                >
                  <FileSignature className="admin-btn-icon" />
                  <span>Digitalno potpiši i ovjeri rok</span>
                </button>
              )}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead className="admin-thead">
              <tr>
                <th className="admin-th">Student</th>
                <th className="admin-th">Broj indeksa</th>
                <th className="admin-th">Ocjena</th>
                <th className="admin-th">Status roka</th>
                <th className="admin-th">Digitalni potpis referade</th>
              </tr>
            </thead>
            <tbody className="admin-tbody">
              {termStudents.map((st) => (
                <tr key={st.id}>
                  <td className="admin-td" style={{ fontWeight: 600, color: '#ffffff' }}>
                    {st.studentName}
                  </td>
                  <td className="admin-td" style={{ fontFamily: 'monospace', color: '#a5b4fc' }}>
                    {st.studentIndex}
                  </td>
                  <td className="admin-td">
                    {adminSubRole === 'professor' && !selectedTerm.locked ? (
                      <select
                        value={st.grade}
                        onChange={(e) => handleGradeChange(st.id, Number(e.target.value))}
                        className="admin-grade-select"
                      >
                        <option value={0}>- (Nepoloženo)</option>
                        <option value={5}>5 (Izvrstan)</option>
                        <option value={4}>4 (Vrlo dobar)</option>
                        <option value={3}>3 (Dobar)</option>
                        <option value={2}>2 (Dovoljan)</option>
                        <option value={1}>1 (Nedovoljan)</option>
                      </select>
                    ) : (
                      <span className="admin-grade-pill">{st.grade}</span>
                    )}
                  </td>
                  <td className="admin-td">
                    {selectedTerm.certifiedByRegistry
                      ? 'Ovjereno za potvrdu'
                      : selectedTerm.locked
                        ? 'Zaključano — čeka referadu'
                        : 'U tijeku unosa'}
                  </td>
                  <td className="admin-td">
                    {selectedTerm.registrySignature ? (
                      <div className="admin-sig-text" title={selectedTerm.registrySignature}>
                        {selectedTerm.registrySignature}
                      </div>
                    ) : (
                      <span style={{ color: '#64748b', fontSize: '0.8rem' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sekcija Referade: Zahtjevi za potvrde + Rangiranje za Rektorovu i Dekanovu nagradu */}
      {adminSubRole === 'registry' && (
        <>
          <div className="admin-panel-card">
            <div className="admin-panel-header">
              <div className="admin-panel-title-group">
                <BookOpen className="admin-panel-icon" />
                <h2 className="admin-panel-title">Zahtjevi studenata za ovjeru potvrda</h2>
              </div>
            </div>

            <div className="cert-req-list">
              {certificates.map((cert) => (
                <div key={cert.id} className="cert-req-item">
                  <div>
                    <p className="cert-req-title">
                      {cert.id} • {cert.type}
                    </p>
                    <p className="cert-req-sub">
                      Svrha: {cert.purpose} • Datum: {cert.issuedAt}
                    </p>
                  </div>

                  {cert.status === 'SIGNED' ? (
                    <span className="term-status term-status--certified">
                      <CheckCircle2 className="term-status-icon" />
                      <span>Digitalno potpisano</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isSigning}
                      onClick={() => handleSignCertificateRequest(cert.id)}
                      className="admin-btn admin-btn--certify"
                    >
                      <FileSignature className="admin-btn-icon" />
                      <span>Ovjeri potvrdu</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="admin-panel-card">
            <div className="admin-panel-header">
              <div className="admin-panel-title-group">
                <Trophy className="admin-panel-icon" style={{ color: '#fde047' }} />
                <h2 className="admin-panel-title">
                  Rangiranje studenata po prosjeku — Rektorova i Dekanova nagrada
                </h2>
              </div>
            </div>

            <div className="ranking-grid">
              {studentRanking.map((student, index) => {
                const isRector = student.award === 'Rektorova nagrada';
                const isDean = student.award === 'Dekanova nagrada';

                return (
                  <div
                    key={student.studentIndex}
                    className={`rank-card ${
                      isRector ? 'rank-card--rector' : isDean ? 'rank-card--dean' : ''
                    }`}
                  >
                    <div className="rank-top">
                      <span className="rank-pos">#{index + 1}</span>
                      {student.award && (
                        <span
                          className={`rank-award-badge ${
                            isRector ? 'rank-award-badge--rector' : 'rank-award-badge--dean'
                          }`}
                        >
                          {isRector ? (
                            <Trophy className="rank-award-icon" />
                          ) : (
                            <Award className="rank-award-icon" />
                          )}
                          <span>{student.award}</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="rank-student-name">{student.studentName}</h3>
                      <p className="rank-student-index">Indeks: {student.studentIndex}</p>
                    </div>

                    <div className="rank-metrics">
                      <span className="rank-avg">Prosjek: {student.average.toFixed(2)}</span>
                      <span className="rank-ects">{student.totalEcts} ECTS</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
