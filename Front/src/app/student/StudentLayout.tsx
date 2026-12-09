import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useWeb3 } from '../../context/Web3Context';
import { BookOpen, FileCheck, QrCode, LogOut, GraduationCap } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const styles = `
  .student-layout {
    position: relative;
    min-height: 100vh;
    display: flex;
    flex-direction: row;
    background-color: #020617;
    color: #f1f5f9;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  .student-sidebar {
    position: relative;
    z-index: 2;
    width: 272px;
    flex-shrink: 0;
    background: rgba(15, 23, 42, 0.85);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-right: 1px solid rgba(51, 65, 85, 0.7);
    padding: 1.5rem 1.25rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .student-brand {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    font-size: 1.2rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #ffffff;
    margin-bottom: 2.25rem;
    padding: 0 0.35rem;
  }

  .student-brand-icon-wrap {
    width: 38px;
    height: 38px;
    border-radius: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(56, 189, 248, 0.12));
    border: 1px solid rgba(129, 140, 248, 0.35);
    color: #818cf8;
    box-shadow: 0 0 20px rgba(99, 102, 241, 0.2);
  }

  .student-brand-icon {
    width: 20px;
    height: 20px;
  }

  .student-brand-text {
    background: linear-gradient(135deg, #ffffff 30%, #a5b4fc 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  .student-nav {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .student-nav-link {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.78rem 1rem;
    border-radius: 0.8rem;
    font-size: 0.9rem;
    font-weight: 500;
    color: #94a3b8;
    text-decoration: none;
    border: 1px solid transparent;
    transition: all 0.2s ease;
    white-space: nowrap;
  }

  .student-nav-link:hover {
    color: #f8fafc;
    background: rgba(30, 41, 59, 0.65);
    border-color: rgba(71, 85, 105, 0.45);
  }

  .student-nav-link.is-active {
    color: #ffffff;
    font-weight: 600;
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.28), rgba(79, 70, 229, 0.16));
    border-color: rgba(129, 140, 248, 0.45);
    box-shadow: 0 8px 24px -8px rgba(99, 102, 241, 0.45);
  }

  .student-nav-link.is-active .student-nav-icon {
    color: #a5b4fc;
  }

  .student-nav-icon {
    width: 17px;
    height: 17px;
    flex-shrink: 0;
    transition: transform 0.2s ease, color 0.2s ease;
  }

  .student-nav-link:hover .student-nav-icon {
    transform: translateX(2px);
  }

  .student-footer {
    padding-top: 1.25rem;
    margin-top: 1.5rem;
    border-top: 1px solid rgba(51, 65, 85, 0.65);
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .wallet-box {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    background: rgba(2, 6, 23, 0.8);
    border: 1px solid rgba(51, 65, 85, 0.75);
    border-radius: 0.75rem;
    padding: 0.7rem 0.8rem;
    font-size: 0.76rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    color: #cbd5e1;
  }

  .wallet-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: #34d399;
    box-shadow: 0 0 10px rgba(52, 211, 153, 0.8);
    flex-shrink: 0;
  }

  .wallet-address {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .api-pill {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.45rem 0.75rem;
    border-radius: 0.65rem;
    background: rgba(2, 6, 23, 0.6);
    border: 1px solid rgba(51, 65, 85, 0.55);
    font-size: 0.72rem;
    color: #94a3b8;
  }

  .api-pill-badge {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-weight: 700;
    padding: 0.12rem 0.45rem;
    border-radius: 0.4rem;
  }

  .api-pill-badge--online {
    color: #34d399;
    background: rgba(16, 185, 129, 0.14);
    border: 1px solid rgba(52, 211, 153, 0.35);
  }

  .api-pill-badge--offline {
    color: #fbbf24;
    background: rgba(245, 158, 11, 0.14);
    border: 1px solid rgba(251, 191, 36, 0.35);
  }

  .logout-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.65rem 1rem;
    border-radius: 0.75rem;
    border: 1px solid rgba(244, 63, 94, 0.2);
    background: rgba(244, 63, 94, 0.06);
    color: #fb7185;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .logout-btn:hover {
    background: rgba(244, 63, 94, 0.15);
    border-color: rgba(244, 63, 94, 0.45);
    color: #fda4af;
  }

  .logout-icon {
    width: 16px;
    height: 16px;
  }

  .student-main {
    position: relative;
    z-index: 1;
    flex: 1;
    padding: 2rem 2.5rem;
    min-width: 0;
    box-sizing: border-box;
    overflow-x: hidden;
    width: 100%;
    margin: 0 auto;
    animation: layoutFadeIn 0.35s ease-out;
  }

  @keyframes layoutFadeIn {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 768px) {
    .student-layout {
      flex-direction: column;
    }

    .student-sidebar {
      width: 100%;
      border-right: none;
      border-bottom: 1px solid rgba(51, 65, 85, 0.7);
      padding: 1.15rem 1rem;
      gap: 1rem;
    }

    .student-brand {
      margin-bottom: 0.85rem;
    }

    .student-nav {
      flex-direction: row;
      overflow-x: auto;
      padding-bottom: 0.25rem;
      gap: 0.4rem;
    }

    .student-nav-link {
      padding: 0.6rem 0.85rem;
      font-size: 0.84rem;
    }

    .student-footer {
      margin-top: 0.5rem;
      padding-top: 0.85rem;
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
    }

    .wallet-box {
      max-width: 58%;
    }

    .logout-btn {
      width: auto;
      padding: 0.6rem 0.9rem;
    }

    .student-main {
      padding: 1.5rem 1rem;
    }
  }
`;

export const StudentLayout: React.FC = () => {
  const { walletAddress, logout } = useWeb3();
  const navigate = useNavigate();
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/health`)
      .then((res) => {
        if (active) setApiOnline(res.ok);
      })
      .catch(() => {
        if (active) setApiOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'student-nav-link is-active' : 'student-nav-link';

  return (
    <div className="student-layout">
      <style>{styles}</style>

      <aside className="student-sidebar">
        <div>
          <div className="student-brand">
            <div className="student-brand-icon-wrap">
              <GraduationCap className="student-brand-icon" />
            </div>
            <span className="student-brand-text">e-Indeks Student</span>
          </div>

          <nav className="student-nav">
            <NavLink to="/student" end className={getLinkClass}>
              <BookOpen className="student-nav-icon" />
              <span>Ocjene i ECTS</span>
            </NavLink>
            <NavLink to="/student/certificates" className={getLinkClass}>
              <FileCheck className="student-nav-icon" />
              <span>Potvrde i Diplome</span>
            </NavLink>
            <NavLink to="/student/share" className={getLinkClass}>
              <QrCode className="student-nav-icon" />
              <span>Privatnost i QR Share</span>
            </NavLink>
          </nav>
        </div>

        <div className="student-footer">
          <div className="wallet-box" title={walletAddress || ''}>
            <span className="wallet-dot" />
            <span className="wallet-address">{walletAddress || 'Nepovezan wallet'}</span>
          </div>

          <div className="api-pill" title={API_BASE_URL}>
            <span>Backend API</span>
            <span
              className={`api-pill-badge ${
                apiOnline ? 'api-pill-badge--online' : 'api-pill-badge--offline'
              }`}
            >
              {apiOnline === null ? '...' : apiOnline ? 'ONLINE' : 'OFFLINE'}
            </span>
          </div>

          <button type="button" onClick={handleLogout} className="logout-btn">
            <LogOut className="logout-icon" />
            <span>Odjava</span>
          </button>
        </div>
      </aside>

      <main className="student-main">
        <Outlet />
      </main>
    </div>
  );
};