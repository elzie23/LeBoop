import React from 'react';
import { Navigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import type { Role } from '../types';

interface RoleGuardProps {
  allowedRole: Exclude<Role, null>;
  children: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRole, children }) => {
  const { role } = useWeb3();

  if (!role) {
    return <Navigate to="/" replace />;
  }

  if (role !== allowedRole) {
    return <Navigate to={role === 'student' ? '/student' : '/admin'} replace />;
  }

  return <>{children}</>;
};