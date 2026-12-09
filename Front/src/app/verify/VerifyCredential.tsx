import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useWeb3 } from '../../context/Web3Context';
import {
  verifySignedCredential,
  type VerifyCredentialResponse,
} from '../../services/credentialApi';
import type { SharedFieldsConfig } from '../../types';
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  ArrowLeft,
  Loader2,
} from 'lucide-react';

const styles = `
  .verify-page {
    position: relative;
    min-height: 100vh;
    width: 100%;
    background-color: #020617;
    color: #f1f5f9;
    padding: 2rem 1.25rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  .verify-bg-grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(16, 185, 129, 0.045) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(16, 185, 129, 0.045) 1px, transparent 1px);
    background-size: 48px 48px;
    mask-image: radial-gradient(circle at center, black 40%, transparent 82%);
    -webkit-mask-image: radial-gradient(circle at center, black 40%, transparent 82%);
    pointer-events: none;
  }

  .verify-bg-glow {
    position: absolute;
    width: 520px;
    height: 520px;
    border-radius: 50%;
    filter: blur(140px);
    opacity: 0.2;
    pointer-events: none;
  }

  .verify-bg-glow--emerald {
    top: -140px;
    left: 20%;
    background: #10b981;
  }

  .verify-bg-glow--indigo {
    bottom: -160px;
    right: 20%;
    background: #6366f1;
  }

  .verify-card {
    position: relative;
    z-index: 1;
    max-width: 720px;
    width: 100%;
    padding: 2rem;
    border-radius: 1.65rem;
    background: rgba(15, 23, 42, 0.82);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(16, 185, 129, 0.35);
    box-shadow: 0 25px 60px -20px rgba(2, 6, 23, 0.9),
                0 0 40px -15px rgba(16, 185, 129, 0.22);
    display: flex;
    flex-direction: column;
    gap: 1.6rem;
    animation: verifyFadeUp 0.45s ease-out;
  }

  .verify-card--invalid {
    border-color: rgba(244, 63, 94, 0.45);
    box-shadow: 0 25px 60px -20px rgba(2, 6, 23, 0.9),
                0 0 40px -15px rgba(244, 63, 94, 0.22);
  }

  @media (max-width: 640px) {
    .verify-card {
      padding: 1.4rem;
      border-radius: 1.25rem;
    }
  }

  .verify-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    padding-bottom: 1.15rem;
    border-bottom: 1px solid rgba(51, 65, 85, 0.75);
  }

  .verify-title-group {
    display: flex;
    align-items: center;
    gap: 0.85rem;
  }

  .verify-shield-box {
    width: 46px;
    height: 46px;
    border-radius: 0.9rem;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.22), rgba(52, 211, 153, 0.08));
    border: 1px solid rgba(52, 211, 153, 0.35);
    box-shadow: 0 0 22px rgba(16, 185, 129, 0.22);
    color: #34d399;
  }

  .verify-shield-box--invalid {
    background: linear-gradient(135deg, rgba(244, 63, 94, 0.22), rgba(251, 113, 133, 0.08));
    border-color: rgba(251, 113, 133, 0.35);
    box-shadow: 0 0 22px rgba(244, 63, 94, 0.22);
    color: #fb7185;
  }

  .verify-shield-icon {
    width: 24px;
    height: 24px;
  }

  .verify-spin {
    animation: verifySpin 1s linear infinite;
  }

  .verify-title {
    font-size: clamp(1.15rem, 2.3vw, 1.38rem);
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #ffffff;
    margin: 0;
  }

  .verify-badge-sub {
    font-size: 0.78rem;
    font-weight: 600;
    color: #34d399;
    margin: 0.2rem 0 0;
  }

  .verify-badge-sub--invalid {
    color: #fb7185;
  }

  .verify-home-link {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.8rem;
    font-weight: 500;
    color: #94a3b8;
    text-decoration: none;
    padding: 0.45rem 0.75rem;
    border-radius: 0.65rem;
    background: rgba(2, 6, 23, 0.6);
    border: 1px solid rgba(51, 65, 85, 0.7);
    white-space: nowrap;
    transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
  }

  .verify-home-link:hover {
    color: #ffffff;
    border-color: rgba(148, 163, 184, 0.5);
    background: rgba(30, 41, 59, 0.7);
  }

  .verify-home-icon {
    width: 14px;
    height: 14px;
  }

  /* Status traka s backenda */
  .verify-backend-status {
    padding: 0.85rem 1rem;
    border-radius: 0.9rem;
    background: rgba(16, 185, 129, 0.08);
    border: 1px solid rgba(16, 185, 129, 0.28);
    font-size: 0.82rem;
    color: #a7f3d0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .verify-backend-status--invalid {
    background: rgba(244, 63, 94, 0.1);
    border-color: rgba(244, 63, 94, 0.32);
    color: #fecdd3;
  }

  .verify-backend-pill {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    padding: 0.2rem 0.55rem;
    border-radius: 0.45rem;
    background: rgba(2, 6, 23, 0.65);
    border: 1px solid rgba(52, 211, 153, 0.35);
    color: #34d399;
  }

  .verify-backend-pill--invalid {
    border-color: rgba(251, 113, 133, 0.4);
    color: #fb7185;
  }

  /* Grid s podacima */
  .verify-fields-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.95rem;
  }

  @media (max-width: 640px) {
    .verify-fields-grid {
      grid-template-columns: 1fr;
    }
  }

  .verify-field-box {
    padding: 1rem 1.15rem;
    border-radius: 0.95rem;
    background: rgba(2, 6, 23, 0.8);
    border: 1px solid rgba(51, 65, 85, 0.75);
    transition: border-color 0.2s ease;
  }

  .verify-field-box:hover {
    border-color: rgba(71, 85, 105, 0.95);
  }

  .verify-field-label {
    font-size: 0.73rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #94a3b8;
    margin: 0;
  }

  .verify-field-value {
    font-size: 1.02rem;
    font-weight: 700;
    color: #ffffff;
    margin: 0.35rem 0 0;
  }

  .verify-field-value--emerald {
    color: #34d399;
  }

  .verify-field-value--indigo {
    color: #818cf8;
  }

  .verify-hidden-value {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.84rem;
    font-weight: 500;
    color: #64748b;
  }

  .verify-lock-icon {
    width: 13px;
    height: 13px;
    flex-shrink: 0;
  }

  /* Sekcije */
  .verify-section {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .verify-section-title {
    font-size: 0.88rem;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }

  .verify-grades-list {
    border-radius: 0.95rem;
    background: rgba(2, 6, 23, 0.8);
    border: 1px solid rgba(51, 65, 85, 0.75);
    overflow: hidden;
  }

  .verify-grade-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.85rem 1.05rem;
    font-size: 0.875rem;
    color: #e2e8f0;
    border-bottom: 1px solid rgba(51, 65, 85, 0.5);
  }

  .verify-grade-row:last-child {
    border-bottom: none;
  }

  .verify-grade-pill {
    font-weight: 700;
    color: #ffffff;
    background: rgba(30, 41, 59, 0.9);
    border: 1px solid rgba(71, 85, 105, 0.65);
    padding: 0.2rem 0.6rem;
    border-radius: 0.5rem;
    white-space: nowrap;
  }

  .verify-privacy-notice {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.85rem 1rem;
    border-radius: 0.9rem;
    background: rgba(2, 6, 23, 0.55);
    border: 1px dashed rgba(71, 85, 105, 0.75);
    font-size: 0.8rem;
    color: #94a3b8;
  }

  .verify-notice-icon {
    width: 16px;
    height: 16px;
    color: #64748b;
    flex-shrink: 0;
  }

  /* Potpisane potvrde */
  .verify-cert-item {
    padding: 0.9rem 1.05rem;
    border-radius: 0.95rem;
    background: rgba(2, 6, 23, 0.82);
    border: 1px solid rgba(16, 185, 129, 0.25);
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .verify-cert-title {
    font-size: 0.85rem;
    font-weight: 600;
    color: #ffffff;
    margin: 0;
  }

  .verify-cert-sig {
    font-size: 0.75rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    color: #34d399;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @keyframes verifyFadeUp {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes verifySpin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;

export const VerifyCredential: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { grades, certificates, studentName, studentIndex } = useWeb3();

  const [isVerifying, setIsVerifying] = useState(false);
  const [backendResult, setBackendResult] =
    useState<VerifyCredentialResponse | null>(null);

  let permissions: SharedFieldsConfig = {
    fullName: true,
    studentIndex: true,
    gpa: true,
    totalEcts: true,
    detailedGrades: false,
    erasmusCertificates: true,
  };

  try {
    const raw = searchParams.get('data');
    if (raw) {
      permissions = JSON.parse(atob(raw));
    }
  } catch {
    // Fallback na default dopuštenja
  }

  const credentialToken = searchParams.get('credential');

  useEffect(() => {
    if (!credentialToken) {
      setBackendResult(null);
      return;
    }

    let cancelled = false;
    setIsVerifying(true);

    verifySignedCredential(credentialToken)
      .then((res) => {
        if (!cancelled) {
          setBackendResult(res);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setBackendResult({
            valid: false,
            message:
              err instanceof Error
                ? err.message
                : 'Greška pri komunikaciji s verifikacijskim poslužiteljem.',
          });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsVerifying(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [credentialToken]);

  const isInvalid = backendResult !== null && !backendResult.valid;

  const signedGrades = grades.filter((g) => g.signedByUniversity);
  const totalEcts = signedGrades.reduce((s, g) => s + g.ects, 0);
  const gpa = signedGrades.length
    ? (
        signedGrades.reduce((s, g) => s + g.grade, 0) / signedGrades.length
      ).toFixed(2)
    : '0.00';

  return (
    <div className="verify-page">
      <style>{styles}</style>

      <div className="verify-bg-glow verify-bg-glow--emerald" />
      <div className="verify-bg-glow verify-bg-glow--indigo" />
      <div className="verify-bg-grid" />

      <div className={`verify-card ${isInvalid ? 'verify-card--invalid' : ''}`}>
        <div className="verify-header">
          <div className="verify-title-group">
            <div
              className={`verify-shield-box ${
                isInvalid ? 'verify-shield-box--invalid' : ''
              }`}
            >
              {isVerifying ? (
                <Loader2 className="verify-shield-icon verify-spin" />
              ) : isInvalid ? (
                <ShieldAlert className="verify-shield-icon" />
              ) : (
                <ShieldCheck className="verify-shield-icon" />
              )}
            </div>
            <div>
              <h1 className="verify-title">
                {isInvalid
                  ? 'Nevaljana ili opozvana vjerodajnica'
                  : 'Verificirana Akademska Vjerodajnica'}
              </h1>
              <p
                className={`verify-badge-sub ${
                  isInvalid ? 'verify-badge-sub--invalid' : ''
                }`}
              >
                {isVerifying
                  ? 'Provjera kriptografskog potpisa u tijeku...'
                  : isInvalid
                    ? backendResult?.message || 'Potpis se ne podudara s registrom'
                    : 'Kriptografski potpisano od strane Sveučilišta'}
              </p>
            </div>
          </div>

          <Link to="/" className="verify-home-link">
            <ArrowLeft className="verify-home-icon" />
            <span>Početna</span>
          </Link>
        </div>

        {backendResult && (
          <div
            className={`verify-backend-status ${
              !backendResult.valid ? 'verify-backend-status--invalid' : ''
            }`}
          >
            <span>{backendResult.message}</span>
            <span
              className={`verify-backend-pill ${
                !backendResult.valid ? 'verify-backend-pill--invalid' : ''
              }`}
            >
              {backendResult.status || (backendResult.valid ? 'active' : 'invalid')}
            </span>
          </div>
        )}

        {/* Podaci koje je student otkrio */}
        <div className="verify-fields-grid">
          <div className="verify-field-box">
            <p className="verify-field-label">Ime i prezime</p>
            <p className="verify-field-value">
              {permissions.fullName ? (
                studentName
              ) : (
                <span className="verify-hidden-value">
                  <Lock className="verify-lock-icon" /> Skriveno od strane studenta
                </span>
              )}
            </p>
          </div>

          <div className="verify-field-box">
            <p className="verify-field-label">Broj indeksa</p>
            <p className="verify-field-value">
              {permissions.studentIndex ? (
                studentIndex
              ) : (
                <span className="verify-hidden-value">
                  <Lock className="verify-lock-icon" /> Skriveno od strane studenta
                </span>
              )}
            </p>
          </div>

          <div className="verify-field-box">
            <p className="verify-field-label">Ovjereni ECTS bodovi</p>
            <p className="verify-field-value verify-field-value--emerald">
              {permissions.totalEcts ? (
                `${totalEcts} ECTS`
              ) : (
                <span className="verify-hidden-value">
                  <Lock className="verify-lock-icon" /> Skriveno
                </span>
              )}
            </p>
          </div>

          <div className="verify-field-box">
            <p className="verify-field-label">Prosjek ocjena</p>
            <p className="verify-field-value verify-field-value--indigo">
              {permissions.gpa ? (
                gpa
              ) : (
                <span className="verify-hidden-value">
                  <Lock className="verify-lock-icon" /> Skriveno
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Detaljne ocjene (samo ako je student uključio) */}
        {permissions.detailedGrades ? (
          <div className="verify-section">
            <h3 className="verify-section-title">Ovjereni položeni kolegiji</h3>
            <div className="verify-grades-list">
              {signedGrades.map((g) => (
                <div key={g.id} className="verify-grade-row">
                  <span>
                    {g.courseName} ({g.ects} ECTS)
                  </span>
                  <span className="verify-grade-pill">Ocjena: {g.grade}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="verify-privacy-notice">
            <Lock className="verify-notice-icon" />
            <span>
              Pojedinačne ocjene po kolegijima su skrivene postavkama privatnosti studenta.
            </span>
          </div>
        )}

        {/* Potpisane potvrde */}
        {permissions.erasmusCertificates && (
          <div className="verify-section">
            <h3 className="verify-section-title">Službene digitalne potvrde</h3>
            {certificates
              .filter((c) => c.status === 'SIGNED')
              .map((c) => (
                <div key={c.id} className="verify-cert-item">
                  <p className="verify-cert-title">
                    {c.type} — {c.purpose}
                  </p>
                  <p className="verify-cert-sig" title={c.universitySignature}>
                    Digitalni potpis: {c.universitySignature}
                  </p>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};