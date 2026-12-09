import React from 'react';
import { useWeb3 } from '../../context/Web3Context';
import { CheckCircle2, Clock } from 'lucide-react';

const styles = `
  .grades-page {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    color: #f1f5f9;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  .grades-header {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .grades-title {
    font-size: clamp(1.5rem, 2.5vw, 1.85rem);
    font-weight: 800;
    letter-spacing: -0.025em;
    color: #ffffff;
    margin: 0;
  }

  .grades-subtitle {
    font-size: 0.925rem;
    color: #94a3b8;
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .grades-student-name {
    color: #e2e8f0;
    font-weight: 600;
  }

  .grades-index-pill {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.8rem;
    color: #a5b4fc;
    background: rgba(99, 102, 241, 0.12);
    border: 1px solid rgba(129, 140, 248, 0.28);
    padding: 0.15rem 0.55rem;
    border-radius: 0.45rem;
  }

  /* Sažetak / KPI kartice */
  .grades-stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.15rem;
  }

  @media (max-width: 640px) {
    .grades-stats-grid {
      grid-template-columns: 1fr;
    }
  }

  .stat-card {
    position: relative;
    padding: 1.4rem 1.5rem;
    border-radius: 1.2rem;
    background: rgba(15, 23, 42, 0.78);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(51, 65, 85, 0.75);
    overflow: hidden;
    transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
  }

  .stat-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    opacity: 0.8;
  }

  .stat-card--neutral::before {
    background: linear-gradient(90deg, #64748b, #cbd5e1);
  }

  .stat-card--emerald::before {
    background: linear-gradient(90deg, #10b981, #34d399);
  }

  .stat-card--indigo::before {
    background: linear-gradient(90deg, #6366f1, #38bdf8);
  }

  .stat-card:hover {
    transform: translateY(-3px);
    border-color: rgba(71, 85, 105, 0.9);
    box-shadow: 0 16px 32px -16px rgba(2, 6, 23, 0.85);
  }

  .stat-label {
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #94a3b8;
    margin: 0;
  }

  .stat-value {
    font-size: 1.95rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    margin: 0.45rem 0 0;
  }

  .stat-value--white {
    color: #ffffff;
  }

  .stat-value--emerald {
    color: #34d399;
    text-shadow: 0 0 24px rgba(52, 211, 153, 0.2);
  }

  .stat-value--indigo {
    color: #818cf8;
    text-shadow: 0 0 24px rgba(129, 140, 248, 0.22);
  }

  /* Tablica ocjena */
  .grades-table-wrap {
    border-radius: 1.25rem;
    background: rgba(15, 23, 42, 0.78);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(51, 65, 85, 0.75);
    box-shadow: 0 18px 40px -20px rgba(2, 6, 23, 0.85);
    overflow-x: auto;
  }

  .grades-table {
    width: 100%;
    text-align: left;
    border-collapse: collapse;
    min-width: 680px;
  }

  .grades-thead-row {
    background: rgba(2, 6, 23, 0.55);
    border-bottom: 1px solid rgba(51, 65, 85, 0.75);
  }

  .grades-th {
    padding: 1rem 1.15rem;
    font-size: 0.74rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #94a3b8;
    white-space: nowrap;
  }

  .grades-tbody-row {
    border-bottom: 1px solid rgba(51, 65, 85, 0.45);
    transition: background-color 0.18s ease;
  }

  .grades-tbody-row:last-child {
    border-bottom: none;
  }

  .grades-tbody-row:hover {
    background: rgba(30, 41, 59, 0.45);
  }

  .grades-td {
    padding: 1rem 1.15rem;
    font-size: 0.9rem;
    color: #e2e8f0;
    vertical-align: middle;
  }

  .course-code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.82rem;
    font-weight: 600;
    color: #818cf8;
    background: rgba(99, 102, 241, 0.1);
    border: 1px solid rgba(99, 102, 241, 0.25);
    padding: 0.22rem 0.55rem;
    border-radius: 0.45rem;
    white-space: nowrap;
  }

  .course-name {
    font-weight: 600;
    color: #ffffff;
  }

  .course-ects {
    color: #cbd5e1;
    font-weight: 500;
  }

  .grade-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 2rem;
    padding: 0.28rem 0.65rem;
    border-radius: 0.55rem;
    background: rgba(30, 41, 59, 0.9);
    border: 1px solid rgba(71, 85, 105, 0.65);
    font-weight: 800;
    font-size: 0.875rem;
    color: #ffffff;
  }

  .course-professor {
    color: #94a3b8;
    font-size: 0.875rem;
  }

  .sign-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.76rem;
    font-weight: 600;
    padding: 0.3rem 0.72rem;
    border-radius: 9999px;
    white-space: nowrap;
  }

  .sign-badge--verified {
    color: #34d399;
    background: rgba(16, 185, 129, 0.12);
    border: 1px solid rgba(16, 185, 129, 0.28);
    box-shadow: 0 0 14px rgba(16, 185, 129, 0.1);
  }

  .sign-badge--pending {
    color: #fbbf24;
    background: rgba(245, 158, 11, 0.12);
    border: 1px solid rgba(245, 158, 11, 0.28);
  }

  .sign-icon {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
  }
`;

export const StudentGrades: React.FC = () => {
  const { grades } = useWeb3();

  const totalEcts = grades.reduce((sum, g) => sum + g.ects, 0);
  const verifiedEcts = grades
    .filter((g) => g.signedByUniversity)
    .reduce((sum, g) => sum + g.ects, 0);
  const gpa = grades.length
    ? (grades.reduce((sum, g) => sum + g.grade, 0) / grades.length).toFixed(2)
    : '0.00';

  return (
    <div className="grades-page">
      <style>{styles}</style>

      <div className="grades-header">
        <h1 className="grades-title">Moj e-Indeks (Read-Only)</h1>
        <p className="grades-subtitle">
          <span>
            Student: <strong className="grades-student-name">Luka Marić</strong>
          </span>
          <span>•</span>
          <span>
            Broj indeksa: <span className="grades-index-pill">1245/23</span>
          </span>
        </p>
      </div>

      {/* Sažetak */}
      <div className="grades-stats-grid">
        <div className="stat-card stat-card--neutral">
          <p className="stat-label">Ostvareni ECTS</p>
          <p className="stat-value stat-value--white">{totalEcts} ECTS</p>
        </div>

        <div className="stat-card stat-card--emerald">
          <p className="stat-label">Digitalno potpisani ECTS</p>
          <p className="stat-value stat-value--emerald">{verifiedEcts} ECTS</p>
        </div>

        <div className="stat-card stat-card--indigo">
          <p className="stat-label">Prosjek ocjena</p>
          <p className="stat-value stat-value--indigo">{gpa}</p>
        </div>
      </div>

      {/* Tablica ocjena */}
      <div className="grades-table-wrap">
        <table className="grades-table">
          <thead>
            <tr className="grades-thead-row">
              <th className="grades-th">Šifra</th>
              <th className="grades-th">Kolegij</th>
              <th className="grades-th">ECTS</th>
              <th className="grades-th">Ocjena</th>
              <th className="grades-th">Profesor</th>
              <th className="grades-th">Potpis Sveučilišta</th>
            </tr>
          </thead>
          <tbody>
            {grades.map((g) => (
              <tr key={g.id} className="grades-tbody-row">
                <td className="grades-td">
                  <span className="course-code">{g.courseCode}</span>
                </td>
                <td className="grades-td course-name">{g.courseName}</td>
                <td className="grades-td course-ects">{g.ects}</td>
                <td className="grades-td">
                  <span className="grade-badge">{g.grade}</span>
                </td>
                <td className="grades-td course-professor">{g.professor}</td>
                <td className="grades-td">
                  {g.signedByUniversity ? (
                    <span className="sign-badge sign-badge--verified">
                      <CheckCircle2 className="sign-icon" />
                      <span>Potpisano</span>
                    </span>
                  ) : (
                    <span className="sign-badge sign-badge--pending">
                      <Clock className="sign-icon" />
                      <span>Čeka potpis</span>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};