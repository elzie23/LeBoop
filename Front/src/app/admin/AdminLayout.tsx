import React, { useEffect, useState } from 'react';
import { Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import { useWeb3 } from '../../context/Web3Context';
import { ShieldCheck, LogOut, UserCheck, Building2 } from 'lucide-react';

export type AdminSubRole = 'professor' | 'registry';

export interface AdminOutletContext {
  adminSubRole: AdminSubRole;
  setAdminSubRole: React.Dispatch<React.SetStateAction<AdminSubRole>>;
}

const styles = `
  .admin-layout {
    position: relative;
    min-height: 100vh;
    background-color: #020617;
    color: #f1f5f9;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  .admin-bg-glow {
    position: fixed;
    width: 520px;
    height: 520px;
    border-radius: 50%;
    filter: blur(150px);
    opacity: 0.14;
    pointer-events: none;
    z-index: 0;
  }

  .admin-bg-glow--emerald {
    top: -160px;
    right: 12%;
    background: #10b981;
  }

  .admin-bg-glow--indigo {
    bottom: -180px;
    left: 10%;
    background: #6366f1;
  }

  .admin-header {
    position: sticky;
    top: 0;
    z-index: 20;
    background: rgba(15, 23, 42, 0.86);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-bottom: 1px solid rgba(51, 65, 85, 0.75);
    padding: 0.95rem 1.5rem;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .admin-brand {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    font-size: 1.05rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #ffffff;
  }

  .admin-brand-icon-wrap {
    width: 38px;
    height: 38px;
    border-radius: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.24), rgba(52, 211, 153, 0.08));
    border: 1px solid rgba(52, 211, 153, 0.35);
    color: #34d399;
    box-shadow: 0 0 20px rgba(16, 185, 129, 0.18);
  }

  .admin-brand-icon {
    width: 20px;
    height: 20px;
  }

  .admin-brand-sub {
    color: #34d399;
    font-weight: 600;
  }

  .admin-header-right {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  .admin-role-switcher {
    display: inline-flex;
    padding: 0.25rem;
    border-radius: 0.8rem;
    background: rgba(2, 6, 23, 0.85);
    border: 1px solid rgba(51, 65, 85, 0.8);
    gap: 0.25rem;
  }

  .admin-role-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.42rem 0.8rem;
    border-radius: 0.6rem;
    border: none;
    background: transparent;
    color: #94a3b8;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .admin-role-btn:hover {
    color: #f8fafc;
  }

  .admin-role-btn.is-active {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.25), rgba(5, 150, 105, 0.16));
    color: #34d399;
    box-shadow: inset 0 0 0 1px rgba(52, 211, 153, 0.4);
  }

  .admin-role-btn-icon {
    width: 14px;
    height: 14px;
  }

  .admin-wallet-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.76rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    color: #cbd5e1;
    background: rgba(2, 6, 23, 0.8);
    border: 1px solid rgba(51, 65, 85, 0.8);
    padding: 0.48rem 0.8rem;
    border-radius: 0.7rem;
    max-width: 220px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .admin-wallet-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #34d399;
    box-shadow: 0 0 8px rgba(52, 211, 153, 0.85);
    flex-shrink: 0;
  }

  .admin-logout-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.84rem;
    font-weight: 600;
    color: #fb7185;
    background: rgba(244, 63, 94, 0.08);
    border: 1px solid rgba(244, 63, 94, 0.24);
    padding: 0.48rem 0.85rem;
    border-radius: 0.7rem;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .admin-logout-btn:hover {
    background: rgba(244, 63, 94, 0.16);
    border-color: rgba(244, 63, 94, 0.48);
    color: #fda4af;
  }

  .admin-logout-icon {
    width: 15px;
    height: 15px;
  }

  .admin-main {
    position: relative;
    z-index: 1;
    max-width: 1220px;
    margin: 0 auto;
    padding: 2rem 1.5rem 3rem;
    animation: adminFadeIn 0.35s ease-out;
  }

  @keyframes adminFadeIn {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

export const AdminLayout: React.FC = () => {
  const { walletAddress, logout } = useWeb3();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialRole: AdminSubRole =
    searchParams.get('role') === 'registry' ? 'registry' : 'professor';

  const [adminSubRole, setAdminSubRole] = useState<AdminSubRole>(initialRole);

  useEffect(() => {
    const paramRole = searchParams.get('role');
    if (paramRole === 'professor' || paramRole === 'registry') {
      setAdminSubRole(paramRole);
    }
  }, [searchParams]);

  const handleSelectSubRole = (nextRole: AdminSubRole) => {
    setAdminSubRole(nextRole);
    setSearchParams({ role: nextRole });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="admin-layout">
      <style>{styles}</style>

      <div className="admin-bg-glow admin-bg-glow--emerald" />
      <div className="admin-bg-glow admin-bg-glow--indigo" />

      <header className="admin-header">
        <div className="admin-brand">
          <div className="admin-brand-icon-wrap">
            <ShieldCheck className="admin-brand-icon" />
          </div>
          <div>
            <span>Sveučilišni Portal</span>{' '}
            <span className="admin-brand-sub">
              • {adminSubRole === 'professor' ? 'Profesor' : 'Referada'}
            </span>
          </div>
        </div>

        <div className="admin-header-right">
          <div className="admin-role-switcher" role="group" aria-label="Odabir administrativne uloge">
            <button
              type="button"
              onClick={() => handleSelectSubRole('professor')}
              className={`admin-role-btn ${adminSubRole === 'professor' ? 'is-active' : ''}`}
            >
              <UserCheck className="admin-role-btn-icon" />
              <span>Profesor</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectSubRole('registry')}
              className={`admin-role-btn ${adminSubRole === 'registry' ? 'is-active' : ''}`}
            >
              <Building2 className="admin-role-btn-icon" />
              <span>Referada</span>
            </button>
          </div>

          <div className="admin-wallet-pill" title={walletAddress || ''}>
            <span className="admin-wallet-dot" />
            <span>{walletAddress || '0xAb58...eC9B'}</span>
          </div>

          <button type="button" onClick={handleLogout} className="admin-logout-btn">
            <LogOut className="admin-logout-icon" />
            <span>Odjava</span>
          </button>
        </div>
      </header>

      <main className="admin-main">
        <Outlet context={{ adminSubRole, setAdminSubRole }} />
      </main>
    </div>
  );
};