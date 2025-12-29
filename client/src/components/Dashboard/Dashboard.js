import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import PeopleIcon from '@mui/icons-material/People';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EventIcon from '@mui/icons-material/Event';
import PaymentIcon from '@mui/icons-material/Payment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import api from '../../utils/api';

const Dashboard = ({ user }) => {
  const navigate = useNavigate();
  // keeping track of all the stats
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    pendingLeaves: 0,
    todayAttendance: 0
  });
  const [employeeStats, setEmployeeStats] = useState({
    myAttendance: null,
    myLeaveBalance: {},
    pendingLeaves: 0 // for showing employee's own data
  });
  const [recentLeaves, setRecentLeaves] = useState([]);

  useEffect(() => {
    if (user.role === 'admin') {
      fetchAdminStats();
    } else if (user.role === 'manager') {
      fetchManagerStats();
    } else {
      fetchEmployeeStats();
    }
  }, [user.role]);

  const fetchAdminStats = async () => {
    try {
      const [employeeRes, leaveRes, attendanceRes] = await Promise.all([
        api.get('/employees/stats'),
        api.get('/leaves?status=pending'),
        api.get('/attendance')
      ]);

      setStats({
        totalEmployees: employeeRes.data.data.totalEmployees,
        activeEmployees: employeeRes.data.data.activeEmployees,
        pendingLeaves: leaveRes.data.count,
        todayAttendance: attendanceRes.data.count
      });
      setRecentLeaves(leaveRes.data.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchManagerStats = async () => {
    try {
      const [leaveRes, attendanceRes] = await Promise.all([
        api.get('/leaves?status=pending'),
        api.get('/attendance')
      ]);

      setStats({
        totalEmployees: 0,
        activeEmployees: 0,
        pendingLeaves: leaveRes.data.count,
        todayAttendance: attendanceRes.data.count
      });
      setRecentLeaves(leaveRes.data.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchEmployeeStats = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [attendanceRes, leaveBalanceRes, leavesRes] = await Promise.all([
        api.get(`/attendance/my-attendance?startDate=${today}&endDate=${today}`),
        api.get(`/leaves/balance`),
        api.get('/leaves?status=pending')
      ]);

      setEmployeeStats({
        myAttendance: attendanceRes.data.data[0] || null,
        myLeaveBalance: leaveBalanceRes.data.data,
        pendingLeaves: leavesRes.data.count
      });
    } catch (error) {
      console.error('Error fetching employee stats:', error);
    }
  };

  // Admin Dashboard
  if (user.role === 'admin') {
    const adminCards = [
      {
        title: 'Total Employees',
        value: stats.totalEmployees,
        icon: <PeopleIcon sx={{ fontSize: 40 }} />,
        color: '#1565c0' // slightly different blue
      },
      {
        title: 'Active Employees',
        value: stats.activeEmployees,
        icon: <PeopleIcon sx={{ fontSize: 40 }} />,
        color: '#2e7d32'
      },
      {
        title: 'Pending Leaves',
        value: stats.pendingLeaves,
        icon: <EventIcon sx={{ fontSize: 40 }} />,
        color: '#f57c00' // warmer orange
      },
      {
        title: "Today's Attendance",
        value: stats.todayAttendance,
        icon: <AccessTimeIcon sx={{ fontSize: 40 }} />,
        color: '#8e24aa' // slightly different purple
      }
    ];

    return (
      <Container maxWidth="lg">
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            Welcome, {user.firstName} {user.lastName}!
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Administrator Dashboard - System Management
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {adminCards.map((card, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card sx={{ height: '100%', backgroundColor: card.color, color: 'white' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="h4" component="div">
                        {card.value}
                      </Typography>
                      <Typography variant="body2">
                        {card.title}
                      </Typography>
                    </Box>
                    <Box>
                      {card.icon}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}

          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Pending Leave Requests
                </Typography>
                <Button size="small" onClick={() => navigate('/leaves')}>
                  View All
                </Button>
              </Box>
              {recentLeaves.length > 0 ? (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Employee</TableCell>
                        <TableCell>Leave Type</TableCell>
                        <TableCell>Duration</TableCell>
                        <TableCell>Days</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {recentLeaves.map((leave) => (
                        <TableRow key={leave._id}>
                          <TableCell>
                            {leave.employee?.firstName} {leave.employee?.lastName}
                          </TableCell>
                          <TableCell>
                            <Chip label={leave.leaveType} size="small" />
                          </TableCell>
                          <TableCell>
                            {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{leave.days} days</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography variant="body2" color="textSecondary">
                  No pending leave requests.
                </Typography>
              )}
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Administrative Actions
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button variant="contained" fullWidth onClick={() => navigate('/employees')}>
                  Manage All Employees
                </Button>
                <Button variant="contained" fullWidth onClick={() => navigate('/departments')}>
                  Manage Departments
                </Button>
                <Button variant="contained" fullWidth onClick={() => navigate('/payroll')}>
                  Process Payroll
                </Button>
                <Button variant="outlined" fullWidth onClick={() => navigate('/attendance')}>
                  View All Attendance
                </Button>
                <Button variant="outlined" fullWidth onClick={() => navigate('/leaves')}>
                  Review All Leaves
                </Button>
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                System Overview
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>Employee Management:</strong>
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                • {stats.totalEmployees} total employees in system
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                • {stats.activeEmployees} currently active
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom sx={{ mt: 2 }}>
                <strong>Today's Activity:</strong>
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                • {stats.todayAttendance} attendance records
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                • {stats.pendingLeaves} pending leave approvals
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    );
  }

  // Manager Dashboard
  if (user.role === 'manager') {
    const managerCards = [
      {
        title: 'Pending Approvals',
        value: stats.pendingLeaves,
        icon: <EventIcon sx={{ fontSize: 40 }} />,
        color: '#ed6c02'
      },
      {
        title: "Today's Attendance",
        value: stats.todayAttendance,
        icon: <AccessTimeIcon sx={{ fontSize: 40 }} />,
        color: '#9c27b0'
      }
    ];

    return (
      <Container maxWidth="lg">
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            Welcome back, {user.firstName}! 👔
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Team Management Dashboard
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {managerCards.map((card, index) => (
            <Grid item xs={12} sm={6} key={index}>
              <Card sx={{ height: '100%', backgroundColor: card.color, color: 'white' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="h4" component="div">
                        {card.value}
                      </Typography>
                      <Typography variant="body2">
                        {card.title}
                      </Typography>
                    </Box>
                    <Box>
                      {card.icon}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}

          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Team Leave Requests Pending Your Approval
                </Typography>
                <Button size="small" onClick={() => navigate('/leaves')}>
                  View All
                </Button>
              </Box>
              {recentLeaves.length > 0 ? (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Employee</TableCell>
                        <TableCell>Leave Type</TableCell>
                        <TableCell>Duration</TableCell>
                        <TableCell>Days</TableCell>
                        <TableCell>Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {recentLeaves.map((leave) => (
                        <TableRow key={leave._id}>
                          <TableCell>
                            {leave.employee?.firstName} {leave.employee?.lastName}
                          </TableCell>
                          <TableCell>
                            <Chip label={leave.leaveType} size="small" />
                          </TableCell>
                          <TableCell>
                            {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{leave.days} days</TableCell>
                          <TableCell>
                            <Button size="small" variant="text" onClick={() => navigate('/leaves')}>
                              Review
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography variant="body2" color="textSecondary">
                  No pending leave requests from your team.
                </Typography>
              )}
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Team Management
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button variant="contained" fullWidth onClick={() => navigate('/leaves')}>
                  Approve/Reject Leaves
                </Button>
                <Button variant="contained" fullWidth onClick={() => navigate('/attendance')}>
                  Monitor Team Attendance
                </Button>
                <Button variant="outlined" fullWidth onClick={() => navigate('/employees')}>
                  View Team Members
                </Button>
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Team Activity
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>Pending Actions:</strong>
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                • {stats.pendingLeaves} leave requests awaiting approval
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom sx={{ mt: 2 }}>
                <strong>Today:</strong>
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                • {stats.todayAttendance} team members marked attendance
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom sx={{ mt: 2 }}>
                <strong>Your Responsibilities:</strong>
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                • Monitor team attendance
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                • Approve/reject leave requests
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                • Review team performance
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    );
  }

  // Employee Dashboard
  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Hi {user.firstName}! 😊
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Your personal dashboard
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Today's Attendance Status */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', backgroundColor: employeeStats.myAttendance ? '#2e7d32' : '#ed6c02', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Today's Attendance
                  </Typography>
                  {employeeStats.myAttendance ? (
                    <>
                      <Typography variant="body2">
                        Clock In: {new Date(employeeStats.myAttendance.clockIn).toLocaleTimeString()}
                      </Typography>
                      {employeeStats.myAttendance.clockOut && (
                        <Typography variant="body2">
                          Clock Out: {new Date(employeeStats.myAttendance.clockOut).toLocaleTimeString()}
                        </Typography>
                      )}
                    </>
                  ) : (
                    <Typography variant="body2">
                      Not clocked in yet
                    </Typography>
                  )}
                </Box>
                <AccessTimeIcon sx={{ fontSize: 50 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Pending Leave Requests */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', backgroundColor: '#1976d2', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h4" component="div">
                    {employeeStats.pendingLeaves}
                  </Typography>
                  <Typography variant="body2">
                    Pending Leave Requests
                  </Typography>
                </Box>
                <EventIcon sx={{ fontSize: 50 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Leave Balance */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Leave Balance
            </Typography>
            <Grid container spacing={2}>
              {Object.entries(employeeStats.myLeaveBalance).map(([type, balance]) => (
                <Grid item xs={12} sm={6} md={3} key={type}>
                  <Box sx={{ p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                    <Typography variant="subtitle2" color="textSecondary" textTransform="capitalize">
                      {type} Leave
                    </Typography>
                    <Typography variant="h4" color="primary">
                      {balance.remaining}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      of {balance.allocated} days
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Button 
                variant="contained" 
                fullWidth 
                startIcon={<AccessTimeIcon />}
                onClick={() => navigate('/attendance')}
              >
                Mark Attendance
              </Button>
              <Button 
                variant="outlined" 
                fullWidth 
                startIcon={<EventIcon />}
                onClick={() => navigate('/leaves')}
              >
                Apply for Leave
              </Button>
              <Button 
                variant="outlined" 
                fullWidth 
                startIcon={<PaymentIcon />}
                onClick={() => navigate('/payroll')}
              >
                View Payslips
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Profile Summary */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              My Profile
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Employee ID: {user.employeeId}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Role: {user.role}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Email: {user.email}
            </Typography>
            <Button 
              variant="outlined" 
              size="small" 
              sx={{ mt: 2 }}
              onClick={() => navigate('/profile')}
            >
              View Full Profile
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;
