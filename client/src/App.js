import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Components
import Login from './components/Auth/Login';
import Dashboard from './components/Dashboard/Dashboard';
import EmployeeList from './components/Employees/EmployeeList';
import EmployeeForm from './components/Employees/EmployeeForm';
import AttendanceView from './components/Attendance/AttendanceView';
import LeaveManagement from './components/Leave/LeaveManagement';
import PayrollView from './components/Payroll/PayrollView';
import DepartmentList from './components/Departments/DepartmentList';
import Profile from './components/Profile/Profile';
import Layout from './components/Layout/Layout';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes>
        <Route 
          path="/login" 
          element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} 
        />
        
        <Route 
          path="/" 
          element={user ? <Layout user={user} onLogout={handleLogout} /> : <Navigate to="/login" />}
        >
          <Route index element={<Dashboard user={user} />} />
          <Route path="employees" element={<EmployeeList user={user} />} />
          <Route path="employees/new" element={<EmployeeForm user={user} />} />
          <Route path="employees/edit/:id" element={<EmployeeForm user={user} />} />
          <Route path="attendance" element={<AttendanceView user={user} />} />
          <Route path="leaves" element={<LeaveManagement user={user} />} />
          <Route path="payroll" element={<PayrollView user={user} />} />
          <Route path="departments" element={<DepartmentList user={user} />} />
          <Route path="profile" element={<Profile user={user} />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}

export default App;
