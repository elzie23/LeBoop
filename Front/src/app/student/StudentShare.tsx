import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useWeb3 } from '../../context/Web3Context';
import type { SharedFieldsConfig } from '../../types';
import { Shield, Copy, Check, ExternalLink } from 'lucide-react';
import { createShareLink } from '../../services/credentialApi';

const styles = `
  .share-page {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    color: #f1f5f9;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  .share-header {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .share-title {
    font-size: clamp(1.5rem, 2.5vw, 1.85rem);
    font-weight: 800;
    letter-spacing: -0.025em;
    color: #ffffff;
    margin: 0;
  }

  .share-subtitle {
    font-size: 0.925rem;
    color: #94a3b8;
    margin: 0;
    line-height: 1.5;
  }

  .share-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.75rem;
    align-items: start;
  }

  @media (max-width: 960px) {
    .share-grid {
      grid-template-columns: 1fr;
    }
  }

  .share-card {
    padding: 1.75rem;
    border-radius: 1.25rem;
    background: rgba(15, 23, 42, 0.78);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(51, 65, 85, 0.75);
    box-shadow: 0 18px 40px -20px rgba(2, 6, 23, 0.85);
  }

  .share-card--controls {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
  }

  .share-card-heading {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    color: #a5b4fc;
    font-size: 1rem;
    font-weight: 700;
    margin: 0;
  }

  .share-card-heading-icon {
    width: 19px;
    height: 19px;
    color: #818cf8;
  }

  .share-fields-list {
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
  }

  .share-field-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.9rem 1rem;
    border-radius: 0.9rem;
    background: rgba(2, 6, 23, 0.72);
    border: 1px solid rgba(51, 65, 85, 0.7);
    cursor: pointer;
    transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.18s ease;
  }

  .share-field-row:hover {
    border-color: rgba(129, 140, 248, 0.45);
    background: rgba(15, 23, 42, 0.9);
  }

  .share-field-row.is-enabled {
    border-color: rgba(99, 102, 241, 0.45);
    background: rgba(99, 102, 241, 0.06);
  }

  .share-field-info {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .share-field-label {
    font-size: 0.9rem;
    font-weight: 600;
    color: #ffffff;
    margin: 0;
  }

  .share-field-desc {
    font-size: 0.78rem;
    color: #94a3b8;
    margin: 0;
    line-height: 1.4;
  }

  /* Custom Switch */
  .switch-wrapper {
    position: relative;
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  .switch-input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
  }

  .switch-track {
    width: 46px;
    height: 26px;
    border-radius: 9999px;
    background: rgba(51, 65, 85, 0.85);
    border: 1px solid rgba(71, 85, 105, 0.8);
    transition: background-color 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
    position: relative;
  }

  .switch-thumb {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #cbd5e1;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
    transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.22s ease;
  }

  .switch-input:checked + .switch-track {
    background: linear-gradient(135deg, #4f46e5, #6366f1);
    border-color: rgba(165, 180, 252, 0.65);
    box-shadow: 0 0 18px rgba(99, 102, 241, 0.45);
  }

  .switch-input:checked + .switch-track .switch-thumb {
    transform: translateX(20px);
    background: #ffffff;
  }

  .switch-input:focus-visible + .switch-track {
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.35);
  }

  /* Desna kartica: QR & Link */
  .share-card--qr {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 1.5rem;
  }

  .qr-frame {
    padding: 1.15rem;
    border-radius: 1.35rem;
    background: #ffffff;
    box-shadow: 0 20px 45px -12px rgba(99, 102, 241, 0.35),
                0 0 0 6px rgba(99, 102, 241, 0.14);
    transition: transform 0.25s ease, box-shadow 0.25s ease;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .qr-frame:hover {
    transform: translateY(-3px) scale(1.015);
    box-shadow: 0 24px 55px -12px rgba(99, 102, 241, 0.5),
                0 0 0 6px rgba(129, 140, 248, 0.22);
  }

  .share-link-box {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .share-link-label {
    font-size: 0.88rem;
    font-weight: 600;
    color: #e2e8f0;
    margin: 0;
  }

  .share-link-row {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    width: 100%;
  }

  .share-link-input {
    flex: 1;
    min-width: 0;
    padding: 0.72rem 0.9rem;
    border-radius: 0.8rem;
    background: rgba(2, 6, 23, 0.85);
    border: 1px solid rgba(51, 65, 85, 0.85);
    color: #94a3b8;
    font-size: 0.78rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    outline: none;
  }

  .share-link-input:focus {
    border-color: rgba(99, 102, 241, 0.6);
    color: #e2e8f0;
  }

  .share-copy-btn {
    flex-shrink: 0;
    width: 42px;
    height: 42px;
    border-radius: 0.8rem;
    border: 1px solid rgba(129, 140, 248, 0.45);
    background: linear-gradient(135deg, #4f46e5, #6366f1);
    color: #ffffff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 10px 24px -8px rgba(99, 102, 241, 0.6);
    transition: transform 0.18s ease, filter 0.18s ease, background 0.2s ease;
  }

  .share-copy-btn:hover {
    transform: translateY(-2px);
    filter: brightness(1.08);
  }

  .share-copy-btn.is-copied {
    background: linear-gradient(135deg, #059669, #10b981);
    border-color: rgba(52, 211, 153, 0.55);
    box-shadow: 0 10px 24px -8px rgba(16, 185, 129, 0.6);
  }

  .share-copy-icon {
    width: 17px;
    height: 17px;
  }

  .share-preview-link {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: #818cf8;
    text-decoration: none;
    padding: 0.4rem 0.75rem;
    border-radius: 0.65rem;
    transition: color 0.2s ease, background-color 0.2s ease;
  }

  .share-preview-link:hover {
    color: #a5b4fc;
    background: rgba(99, 102, 241, 0.1);
  }

  .share-preview-icon {
    width: 16px;
    height: 16px;
  }
`;

export const StudentShare: React.FC = () => {
  const { certificates, studentName, studentIndex } = useWeb3();
  const [copied, setCopied] = useState(false);
  const [config, setConfig] = useState<SharedFieldsConfig>({
    fullName: true,
    studentIndex: true,
    gpa: true,
    totalEcts: true,
    detailedGrades: false, // Skriveno po defaultu (Selective Disclosure)
    erasmusCertificates: true,
  });

  const createSharePayload = () => {
    return {
      student: {
        ...(config.fullName && {
          fullName: studentName,
        }),

        ...(config.studentIndex && {
          studentIndex,
        }),
      },

      permissions: config,
    };
  };

  const toggleField = (key: keyof SharedFieldsConfig) => {
    setConfig((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Kodiramo odabrana dopuštenja u URL parametar
  const encodedPermissions = btoa(JSON.stringify(config));

  // Pridružujemo najnoviji potpisani credential token ako postoji, radi provjere na /credentials/verify
  const latestSignedCert = certificates.find(
    (c) => c.status === 'SIGNED' && c.universitySignature
  );
  const credentialParam = latestSignedCert?.universitySignature
    ? `&credential=${encodeURIComponent(latestSignedCert.universitySignature)}`
    : '';

  const shareUrl = `${window.location.origin}/verify?data=${encodedPermissions}${credentialParam}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const fieldsList: { key: keyof SharedFieldsConfig; label: string; desc: string }[] = [
    { key: 'fullName', label: 'Ime i prezime', desc: studentName },
    { key: 'studentIndex', label: 'Broj indeksa', desc: studentIndex },
    { key: 'totalEcts', label: 'Ukupni ECTS bodovi', desc: 'Prikazuje samo zbroj položenih ECTS-a' },
    { key: 'gpa', label: 'Prosjek ocjena (GPA)', desc: 'Prikazuje ukupan prosjek bez pojedinačnih ocjena' },
    { key: 'detailedGrades', label: 'Detaljan popis svih ocjena', desc: 'Otkriva svaki pojedinačni kolegij i ocjenu' },
    { key: 'erasmusCertificates', label: 'Potpisane Erasmus potvrde', desc: 'Omogućuje uvid u ovjerene potvrde' },
  ];

  return (
    <div className="share-page">
      <style>{styles}</style>

      <div className="share-header">
        <h1 className="share-title">Privatnost i Dijeljenje (Selective Disclosure)</h1>
        <p className="share-subtitle">
          Odaberi koje podatke treća strana smije vidjeti. Ostali podaci ostaju kriptografski skriveni.
        </p>
      </div>

      <div className="share-grid">
        {/* Odabir vidljivih polja */}
        <div className="share-card share-card--controls">
          <h2 className="share-card-heading">
            <Shield className="share-card-heading-icon" />
            <span>Kontrola vidljivosti podataka</span>
          </h2>

          <div className="share-fields-list">
            {fieldsList.map((item) => {
              const isChecked = config[item.key];
              return (
                <label
                  key={item.key}
                  className={`share-field-row ${isChecked ? 'is-enabled' : ''}`}
                >
                  <div className="share-field-info">
                    <p className="share-field-label">{item.label}</p>
                    <p className="share-field-desc">{item.desc}</p>
                  </div>

                  <span className="switch-wrapper">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleField(item.key)}
                      className="switch-input"
                    />
                    <span className="switch-track">
                      <span className="switch-thumb" />
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* QR Kod i Link za dijeljenje */}
        <div className="share-card share-card--qr">
          <div className="qr-frame">
            <QRCodeSVG value={shareUrl} size={200} />
          </div>

          <div className="share-link-box">
            <p className="share-link-label">
              Verifikacijski link za Erasmus / Poslodavca
            </p>
            <div className="share-link-row">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="share-link-input"
              />
              <button
                type="button"
                onClick={handleCopy}
                className={`share-copy-btn ${copied ? 'is-copied' : ''}`}
                title={copied ? 'Kopirano!' : 'Kopiraj link'}
              >
                {copied ? (
                  <Check className="share-copy-icon" />
                ) : (
                  <Copy className="share-copy-icon" />
                )}
              </button>
            </div>
          </div>

          <a
            href={shareUrl}
            target="_blank"
            rel="noreferrer"
            className="share-preview-link"
          >
            <span>Otvori javni pregled kako ga vidi primatelj</span>
            <ExternalLink className="share-preview-icon" />
          </a>
        </div>
      </div>
    </div>
  );
};