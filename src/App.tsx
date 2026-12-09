import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Web3Provider } from './context/Web3Context';
import { RoleGuard } from './components/RoleGuard';
import { LoginPage } from './app/LoginPage';
import { StudentLayout } from './app/student/StudentLayout';
import { StudentGrades } from './app/student/StudentGrades';
import { StudentCertificates } from './app/student/StudentCertificates';
import { StudentShare } from './app/student/StudentShare';
import { AdminLayout } from './app/admin/AdminLayout';
import { AdminDashboard } from './app/admin/AdminDashboard';
import { VerifyCredential } from './app/verify/VerifyCredential';

export function App() {
  return (
    <Web3Provider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/verify" element={<VerifyCredential />} />

          {/* RUTE ZA STUDENTA */}
          <Route
            path="/student"
            element={
              <RoleGuard allowedRole="student">
                <StudentLayout />
              </RoleGuard>
            }
          >
            <Route index element={<StudentGrades />} />
            <Route path="certificates" element={<StudentCertificates />} />
            <Route path="share" element={<StudentShare />} />
          </Route>

          {/* RUTE ZA ADMINA (PROFESOR / REFERADA) */}
          <Route
            path="/admin"
            element={
              <RoleGuard allowedRole="admin">
                <AdminLayout />
              </RoleGuard>
            }
          >
            <Route index element={<AdminDashboard />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Web3Provider>
  );
}

export default App;