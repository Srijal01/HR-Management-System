import React from 'react';
import { Container, Paper, Typography } from '@mui/material';

const Profile = ({ user }) => {
  return (
    <Container maxWidth="md">
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          My Profile
        </Typography>
        <Typography variant="body1">
          Name: {user.firstName} {user.lastName}
        </Typography>
        <Typography variant="body1">
          Email: {user.email}
        </Typography>
        <Typography variant="body1">
          Employee ID: {user.employeeId}
        </Typography>
        <Typography variant="body1">
          Role: {user.role}
        </Typography>
      </Paper>
    </Container>
  );
};

export default Profile;
