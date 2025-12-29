import React from 'react';
import { Container, Paper, Typography } from '@mui/material';

const EmployeeForm = () => {
  return (
    <Container maxWidth="md">
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Employee Form
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Employee creation/editing form will be implemented here.
        </Typography>
      </Paper>
    </Container>
  );
};

export default EmployeeForm;
