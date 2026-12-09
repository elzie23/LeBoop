import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { GraduationCap, UserCheck, Building2, Wallet, ArrowRight } from 'lucide-react';

const styles = `
  .login-page {
    position: relative;
    min-height: 100vh;
    background-color: #020617;
    color: #f1f5f9;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem 1.5rem;
    overflow: hidden;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  .bg-grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(99, 102, 241, 0.05) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(99, 102, 241, 0.05) 1px, transparent 1px);
    background-size: 48px 48px;
    mask-image: radial-gradient(circle at center, black 40%, transparent 80%);
    -webkit-mask-image: radial-gradient(circle at center, black 40%, transparent 80%);
    pointer-events: none;
  }

  .bg-glow {
    position: absolute;
    width: 480px;
    height: 480px;
    border-radius: 50%;
    filter: blur(130px);
    opacity: 0.22;
    pointer-events: none;
  }

  .bg-glow-indigo {
    top: -120px;
    left: 12%;
    background: #6366f1;
  }

  .bg-glow-emerald {
    bottom: -140px;
    right: 12%;
    background: #10b981;
  }

  .login-container {
    position: relative;
    z-index: 1;
    max-width: 1080px;
    width: 100%;
    text-align: center;
    animation: fadeUp 0.6s ease-out;
  }

  .login-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.45rem 1rem;
    border-radius: 9999px;
    background: rgba(99, 102, 241, 0.12);
    border: 1px solid rgba(129, 140, 248, 0.3);
    color: #a5b4fc;
    font-size: 0.875rem;
    font-weight: 500;
    letter-spacing: 0.01em;
    box-shadow: 0 0 25px rgba(99, 102, 241, 0.15);
    margin-bottom: 1.5rem;
  }

  .badge-icon {
    width: 16px;
    height: 16px;
    color: #818cf8;
  }

  .login-title {
    font-size: clamp(2.1rem, 4.3vw, 3.2rem);
    font-weight: 800;
    line-height: 1.15;
    letter-spacing: -0.03em;
    color: #ffffff;
    margin: 0 0 1.1rem;
  }

  .title-gradient {
    background: linear-gradient(135deg, #818cf8 0%, #38bdf8 50%, #34d399 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  .login-subtitle {
    color: #94a3b8;
    font-size: 1.05rem;
    line-height: 1.6;
    max-width: 620px;
    margin: 0 auto 2.5rem;
  }

  .role-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.35rem;
    text-align: left;
  }

  @media (max-width: 960px) {
    .role-grid {
      grid-template-columns: 1fr;
      max-width: 520px;
      margin: 0 auto;
    }
  }

  .role-card {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 1.75rem;
    border-radius: 1.25rem;
    background: rgba(15, 23, 42, 0.72);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(51, 65, 85, 0.7);
    color: inherit;
    text-align: left;
    cursor: pointer;
    transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
                border-color 0.25s ease,
                box-shadow 0.25s ease,
                background-color 0.25s ease;
  }

  .role-card:hover {
    transform: translateY(-5px);
    background: rgba(15, 23, 42, 0.92);
  }

  .role-card:active {
    transform: translateY(-2px);
  }

  .role-card--student:hover {
    border-color: rgba(99, 102, 241, 0.75);
    box-shadow: 0 20px 45px -15px rgba(99, 102, 241, 0.32),
                0 0 0 1px rgba(99, 102, 241, 0.25);
  }

  .role-card--professor:hover {
    border-color: rgba(56, 189, 248, 0.75);
    box-shadow: 0 20px 45px -15px rgba(56, 189, 248, 0.3),
                0 0 0 1px rgba(56, 189, 248, 0.25);
  }

  .role-card--registry:hover {
    border-color: rgba(16, 185, 129, 0.75);
    box-shadow: 0 20px 45px -15px rgba(16, 185, 129, 0.3),
                0 0 0 1px rgba(16, 185, 129, 0.25);
  }

  .role-icon-box {
    width: 50px;
    height: 50px;
    border-radius: 0.9rem;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 1.2rem;
    transition: transform 0.25s ease;
  }

  .role-card:hover .role-icon-box {
    transform: scale(1.06);
  }

  .role-icon-box--student {
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.22), rgba(129, 140, 248, 0.1));
    border: 1px solid rgba(99, 102, 241, 0.32);
    color: #818cf8;
  }

  .role-icon-box--professor {
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.22), rgba(56, 189, 248, 0.1));
    border: 1px solid rgba(56, 189, 248, 0.32);
    color: #38bdf8;
  }

  .role-icon-box--registry {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.22), rgba(52, 211, 153, 0.1));
    border: 1px solid rgba(16, 185, 129, 0.32);
    color: #34d399;
  }

  .role-icon {
    width: 25px;
    height: 25px;
  }

  .role-title {
    font-size: 1.2rem;
    font-weight: 700;
    color: #ffffff;
    margin: 0 0 0.55rem;
  }

  .role-description {
    font-size: 0.9rem;
    line-height: 1.6;
    color: #94a3b8;
    margin: 0;
  }

  .role-action {
    margin-top: 1.65rem;
    padding-top: 0.95rem;
    border-top: 1px solid rgba(51, 65, 85, 0.45);
    display: flex;
    align-items: center;
    font-size: 0.9rem;
    font-weight: 600;
  }

  .role-action--student {
    color: #818cf8;
  }

  .role-action--professor {
    color: #38bdf8;
  }

  .role-action--registry {
    color: #34d399;
  }

  .role-arrow {
    width: 17px;
    height: 17px;
    margin-left: 0.5rem;
    transition: transform 0.25s ease;
  }

  .role-card:hover .role-arrow {
    transform: translateX(5px);
  }

  @keyframes fadeUp {
    from {
      opacity: 0;
      transform: translateY(14px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

export const LoginPage: React.FC = () => {
  const { loginWithRole } = useWeb3();
  const navigate = useNavigate();

  const handleLogin = async (target: 'student' | 'professor' | 'registry') => {
    if (target === 'student') {
      await loginWithRole('student');
      navigate('/student');
      return;
    }

    await loginWithRole('admin');
    navigate(`/admin?role=${target}`);
  };

  return (
    <div className="login-page">
      <style>{styles}</style>

      <div className="bg-glow bg-glow-indigo" />
      <div className="bg-glow bg-glow-emerald" />
      <div className="bg-grid" />

      <div className="login-container">
        <div className="login-badge">
          <Wallet className="badge-icon" />
          <span>Web3 e-Indeks & Decentralizirane Vjerodajnice</span>
        </div>

        <h1 className="login-title">
          Akademske potvrde s{' '}
          <span className="title-gradient">kriptografskim potpisom</span>
        </h1>

        <p className="login-subtitle">
          Odaberi ulogu za spajanje Web3 novčanika. Sustav razdvaja ovlasti
          studenata, nastavnika i studentske referade.
        </p>

        <div className="role-grid">
          {/* 1. Student */}
          <button
            type="button"
            onClick={() => handleLogin('student')}
            className="role-card role-card--student"
          >
            <div>
              <div className="role-icon-box role-icon-box--student">
                <GraduationCap className="role-icon" />
              </div>
              <h2 className="role-title">Student</h2>
              <p className="role-description">
                Pregled ECTS bodova i ocjena, zahtjevi za potvrde i diplome,
                kontrola privatnosti podataka te dijeljenje putem QR koda.
              </p>
            </div>

            <div className="role-action role-action--student">
              <span>Spoji Studentski Wallet</span>
              <ArrowRight className="role-arrow" />
            </div>
          </button>

          {/* 2. Profesor */}
          <button
            type="button"
            onClick={() => handleLogin('professor')}
            className="role-card role-card--professor"
          >
            <div>
              <div className="role-icon-box role-icon-box--professor">
                <UserCheck className="role-icon" />
              </div>
              <h2 className="role-title">Profesor</h2>
              <p className="role-description">
                Pregled vlastitih kolegija, upisanih studenata i ispitnih rokova,
                unos ocjena te zaključavanje roka za ovjeru.
              </p>
            </div>

            <div className="role-action role-action--professor">
              <span>Prijava kao Profesor</span>
              <ArrowRight className="role-arrow" />
            </div>
          </button>

          {/* 3. Referada */}
          <button
            type="button"
            onClick={() => handleLogin('registry')}
            className="role-card role-card--registry"
          >
            <div>
              <div className="role-icon-box role-icon-box--registry">
                <Building2 className="role-icon" />
              </div>
              <h2 className="role-title">Studentska Referada</h2>
              <p className="role-description">
                Digitalno potpisivanje zaključanih rokova i potvrda Sveučilišta
                te rangiranje studenata za Rektorovu i Dekanovu nagradu.
              </p>
            </div>

            <div className="role-action role-action--registry">
              <span>Prijava kao Referada</span>
              <ArrowRight className="role-arrow" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};