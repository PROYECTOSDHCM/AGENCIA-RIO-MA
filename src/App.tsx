import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import Members from './pages/admin/Members';
import Classes from './pages/admin/Classes';
import AdminReservations from './pages/admin/Reservations';
import MemberDashboard from './pages/member/Dashboard';
import MemberReservations from './pages/member/Reservations';
import Profile from './pages/member/Profile';
import SignUp from './pages/SignUp'; // Temporary for initial seed

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
          </Route>

          <Route element={<DashboardLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/members" element={<Members />} />
            <Route path="/admin/classes" element={<Classes />} />
            <Route path="/admin/reservations" element={<AdminReservations />} />
            <Route path="/admin/*" element={<AdminDashboard />} /> {/* Catch all admin sub-routes for now */}

            <Route path="/member" element={<MemberDashboard />} />
            <Route path="/member/profile" element={<Profile />} />
            <Route path="/member/reservations" element={<MemberReservations />} />
            <Route path="/member/*" element={<MemberDashboard />} /> {/* Catch all member sub-routes for now */}
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
