import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import AdminDashboard from './components/AdminDashboard';
import DoctorDashboard from './components/DoctorDashboard';
import UserDashboard from './components/UserDashboard';
import Navbar from './components/Navbar';

export default function App() {
  const [role, setRole] = useState(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    return storedUser?.role || null;
  });

  useEffect(() => {
    // Listen for login/logout changes in localStorage (cross-tab safe)
    const onStorageChange = () => {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      setRole(storedUser?.role || null);
    };
    window.addEventListener('storage', onStorageChange);
    return () => window.removeEventListener('storage', onStorageChange);
  }, []);

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login setRole={setRole} />} />
        <Route path="/register" element={<Register />} />

        <Route path="/admin" element={role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} />
        <Route path="/doctor" element={role === 'doctor' ? <DoctorDashboard /> : <Navigate to="/login" />} />
        <Route path="/user" element={role === 'user' ? <UserDashboard /> : <Navigate to="/login" />} />

        <Route path="*" element={<Navigate to={`/${role || 'login'}`} />} />
      </Routes>
    </BrowserRouter>
  );
}
