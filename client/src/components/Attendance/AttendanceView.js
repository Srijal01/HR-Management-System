import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import api from '../../utils/api';

const AttendanceView = ({ user }) => {
  const [attendance, setAttendance] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);

  useEffect(() => {
    fetchAttendance();
    checkTodayAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const { data } = await api.get('/attendance/my-attendance');
      setAttendance(data.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const checkTodayAttendance = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data } = await api.get(`/attendance/my-attendance?startDate=${today}&endDate=${today}`);
      if (data.data.length > 0) {
        setTodayAttendance(data.data[0]);
      }
    } catch (error) {
      console.error('Error checking today attendance:', error);
    }
  };

  const handleClockIn = async () => {
    try {
      // mark attendance for today
      await api.post('/attendance/clock-in', { location: 'Office' });
      alert('Clocked in successfully!');
      fetchAttendance();
      checkTodayAttendance();
    } catch (error) {
      alert(error.response?.data?.message || 'Error clocking in');
    }
  };

  const handleClockOut = async () => {
    try {
      await api.post('/attendance/clock-out');
      alert('Clocked out successfully!');
      fetchAttendance();
      checkTodayAttendance();
    } catch (error) {
      alert(error.response?.data?.message || 'Error clocking out');
    }
  };

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom>
        Attendance Management
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <AccessTimeIcon sx={{ fontSize: 40 }} />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6">Today's Attendance</Typography>
            {todayAttendance ? (
              <Typography variant="body2">
                Clock In: {new Date(todayAttendance.clockIn).toLocaleTimeString()}
                {todayAttendance.clockOut && ` | Clock Out: ${new Date(todayAttendance.clockOut).toLocaleTimeString()}`}
              </Typography>
            ) : (
              <Typography variant="body2" color="textSecondary">
                Not clocked in yet
              </Typography>
            )}
          </Box>
          {!todayAttendance ? (
            <Button variant="contained" color="primary" onClick={handleClockIn}>
              Clock In
            </Button>
          ) : !todayAttendance.clockOut ? (
            <Button variant="contained" color="secondary" onClick={handleClockOut}>
              Clock Out
            </Button>
          ) : (
            <Chip label="Completed" color="success" />
          )}
        </Box>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Clock In</TableCell>
              <TableCell>Clock Out</TableCell>
              <TableCell>Work Hours</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {attendance.map((record) => (
              <TableRow key={record._id}>
                <TableCell>{new Date(record.date).toLocaleDateString()}</TableCell>
                <TableCell>{new Date(record.clockIn).toLocaleTimeString()}</TableCell>
                <TableCell>
                  {record.clockOut ? new Date(record.clockOut).toLocaleTimeString() : '-'}
                </TableCell>
                <TableCell>{record.workHours.toFixed(2)} hrs</TableCell>
                <TableCell>
                  <Chip
                    label={record.status}
                    color={record.status === 'present' ? 'success' : 'warning'}
                    size="small"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default AttendanceView;
