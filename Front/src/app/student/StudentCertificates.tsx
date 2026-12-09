import React, { useState } from 'react';
import { useWeb3 } from '../../context/Web3Context';
import type { CertificateRequest } from '../../types';
import { FileCheck, Send, CheckCircle2, Clock, Award } from 'lucide-react';

const styles = `
  .certs-page {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: 1200px;
    min-width: 0;
    margin: 0 auto;
    padding: 1.5rem;
    box-sizing: border-box;
    gap: 2rem;
    color: #f1f5f9;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  .certs-header {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .certs-title {
    font-size: clamp(1.3rem, 2.3vw, 1.85rem);
    font-weight: 700;
    letter-spacing: -0.025em;
    color: #ffffff;
    margin: 0;
  }

  .certs-subtitle {
    font-size: 0.925rem;
    color: #94a3b8;
    margin: 0;
    line-height: 1.5;
  }

  /* Forma za novi zahtjev */
  .certs-form-card {
    position: relative;
    padding: 1.75rem;
    border-radius: 1.25rem;
    background: rgba(15, 23, 42, 0.78);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(51, 65, 85, 0.75);
    box-shadow: 0 18px 40px -20px rgba(2, 6, 23, 0.8),
                0 0 0 1px rgba(99, 102, 241, 0.08);
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    width: 100%;
    min-width: 0; 
    box-sizing: border-box;
  }

  .certs-form-title {
    font-size: 1rem;
    font-weight: 600;
    color: #ffffff;
    margin: 0;
  }

  .certs-form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
  }

  @media (max-width: 768px) {
    .certs-form-grid {
      grid-template-columns: 1fr;
    }
  }

  .certs-field {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 0.45rem;
  }

  .certs-label {
    font-size: 0.78rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #94a3b8;
  }

  .certs-input,
  .certs-select {
    width: 100%;
    padding: 0.8rem 0.95rem;
    border-radius: 0.8rem;
    background: rgba(2, 6, 23, 0.85);
    border: 1px solid rgba(51, 65, 85, 0.85);
    color: #f8fafc;
    font-size: 0.9rem;
    font-family: inherit;
    outline: none;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
    box-sizing: border-box;
  }

  .certs-input::placeholder {
    color: #475569;
  }

  .certs-input:focus,
  .certs-select:focus {
    border-color: rgba(99, 102, 241, 0.85);
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.18);
  }

  .certs-submit-btn {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.75rem 1.35rem;
    border-radius: 0.85rem;
    border: 1px solid rgba(129, 140, 248, 0.45);
    background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
    color: #ffffff;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 10px 25px -8px rgba(99, 102, 241, 0.6);
    transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
  }

  .certs-submit-btn:hover {
    transform: translateY(-2px);
    filter: brightness(1.08);
    box-shadow: 0 14px 30px -8px rgba(99, 102, 241, 0.75);
  }

  .certs-submit-btn:active {
    transform: translateY(0);
  }

  .certs-btn-icon {
    width: 16px;
    height: 16px;
  }

  /* Grid s potvrdama */
  .certs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  width: 100%;
  min-width: 0;
  gap: 1.25rem;
  align-items: stretch;
}

.cert-card {
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  overflow: hidden;
}

@media (max-width: 900px) {
  .certs-grid {
    grid-template-columns: 1fr;
  }
}

  @media (max-width: 768px) {
    .certs-grid {
      grid-template-columns: 1fr;
    }
  }

  .cert-card {
    position: relative;
    padding: 1.45rem;
    border-radius: 1.2rem;
    background: rgba(15, 23, 42, 0.75);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(51, 65, 85, 0.75);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.15rem;
    transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
                border-color 0.25s ease,
                box-shadow 0.25s ease;
  }

  .cert-card:hover {
    transform: translateY(-4px);
    border-color: rgba(99, 102, 241, 0.55);
    box-shadow: 0 18px 36px -16px rgba(99, 102, 241, 0.25);
  }

  .cert-card--signed:hover {
    border-color: rgba(16, 185, 129, 0.55);
    box-shadow: 0 18px 36px -16px rgba(16, 185, 129, 0.22);
  }

  .cert-card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.65rem;
    min-width: 0;
    margin-bottom: 0.75rem;
  }

  .cert-id {
    font-size: 0.75rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    color: #94a3b8;
    background: rgba(2, 6, 23, 0.65);
    padding: 0.25rem 0.6rem;
    border-radius: 0.5rem;
    border: 1px solid rgba(51, 65, 85, 0.6);
    display: block;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  }

  .cert-status {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.76rem;
    font-weight: 600;
    padding: 0.28rem 0.7rem;
    border-radius: 9999px;
    flex-shrink: 0;

  }

  .cert-status--signed {
    color: #34d399;
    background: rgba(16, 185, 129, 0.12);
    border: 1px solid rgba(16, 185, 129, 0.3);
    box-shadow: 0 0 15px rgba(16, 185, 129, 0.12);
  }

  .cert-status--pending {
    color: #fbbf24;
    background: rgba(245, 158, 11, 0.12);
    border: 1px solid rgba(245, 158, 11, 0.3);
  }

  .cert-status-icon {
    width: 14px;
    height: 14px;
  }

  .cert-title {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    font-size: 1.02rem;
    font-weight: 700;
    color: #ffffff;
    line-height: 1.4;
    margin: 0 0 0.65rem;
  }

  .cert-type-icon {
    width: 20px;
    height: 20px;
    color: #818cf8;
    flex-shrink: 0;
    margin-top: 2px;
  }

  .cert-meta {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .cert-purpose {
    font-size: 0.875rem;
    color: #cbd5e1;
    margin: 0;
  }

  .cert-date {
    font-size: 0.78rem;
    color: #64748b;
    margin: 0;
  }

  .cert-signature {
    padding: 0.7rem 0.85rem;
    border-radius: 0.8rem;
    background: rgba(2, 6, 23, 0.85);
    border: 1px solid rgba(16, 185, 129, 0.28);
    font-size: 0.76rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    color: #34d399;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

export const StudentCertificates: React.FC = () => {
  const { certificates, requestCertificate } = useWeb3();
  const [type, setType] = useState<CertificateRequest['type']>('ERASMUS_TRANSCRIPT');
  const [purpose, setPurpose] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!purpose.trim()) return;
    requestCertificate(type, purpose);
    setPurpose('');
  };

  const getTypeLabel = (t: CertificateRequest['type']) => {
    switch (t) {
      case 'ERASMUS_TRANSCRIPT':
        return 'Erasmus+ Prijepis ocjena (Transcript of Records)';
      case 'ENROLLMENT_PROOF':
        return 'Potvrda o redovnom studiranju';
      case 'BACHELOR_DIPLOMA':
        return 'Digitalna Diploma (Soulbound NFT)';
    }
  };

  return (
    <div className="certs-page">
      <style>{styles}</style>

      <div className="certs-header">
        <h1 className="certs-title">Potvrde i Digitalne Diplome</h1>
        <p className="certs-subtitle">
          Zatraži službenu potvrdu koju referada potpisuje privatnim ključem Sveučilišta.
        </p>
      </div>

      {/* Forma za novi zahtjev */}
      <form onSubmit={handleSubmit} className="certs-form-card">
        <h2 className="certs-form-title">Novi zahtjev za potvrdu</h2>

        <div className="certs-form-grid">
          <div className="certs-field">
            <label className="certs-label">Vrsta dokumenta</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as CertificateRequest['type'])}
              className="certs-select"
            >
              <option value="ERASMUS_TRANSCRIPT">Erasmus+ Prijepis ocjena</option>
              <option value="ENROLLMENT_PROOF">Potvrda o statusu studenta</option>
              <option value="BACHELOR_DIPLOMA">Digitalna Diploma</option>
            </select>
          </div>

          <div className="certs-field">
            <label className="certs-label">Svrha / Institucija primatelj</label>
            <input
              type="text"
              placeholder="npr. Erasmus+ prijava - Sveučilište u Beču"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="certs-input"
              required
            />
          </div>
        </div>

        <button type="submit" className="certs-submit-btn">
          <Send className="certs-btn-icon" />
          <span>Pošalji zahtjev referadi</span>
        </button>
      </form>

      {/* Lista izdanih i zatraženih potvrda */}
      <div className="certs-grid">
        {certificates.map((cert) => {
          const isSigned = cert.status === 'SIGNED';
          return (
            <div
              key={cert.id}
              className={`cert-card ${isSigned ? 'cert-card--signed' : ''}`}
            >
              <div>
                <div className="cert-card-top">
                  <span className="cert-id">{cert.id}</span>

                  {isSigned ? (
                    <span className="cert-status cert-status--signed">
                      <CheckCircle2 className="cert-status-icon" />
                      <span>Ovjereno</span>
                    </span>
                  ) : (
                    <span className="cert-status cert-status--pending">
                      <Clock className="cert-status-icon" />
                      <span>U obradi</span>
                    </span>
                  )}
                </div>

                <h3 className="cert-title">
                  {cert.type === 'BACHELOR_DIPLOMA' ? (
                    <Award className="cert-type-icon" />
                  ) : (
                    <FileCheck className="cert-type-icon" />
                  )}
                  <span>{getTypeLabel(cert.type)}</span>
                </h3>

                <div className="cert-meta">
                  <p className="cert-purpose">Svrha: {cert.purpose}</p>
                  <p className="cert-date">Datum: {cert.issuedAt}</p>
                </div>
              </div>

              {cert.universitySignature && (
                <div className="cert-signature" title={cert.universitySignature}>
                  Potpis Sveučilišta: {cert.universitySignature}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};