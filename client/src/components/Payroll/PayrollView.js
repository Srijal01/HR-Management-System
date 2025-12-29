import React from 'react';
import { Container, Paper, Typography } from '@mui/material';

const PayrollView = () => {
  return (
    <Container maxWidth="lg">
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Payroll Management
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Payroll management features will be implemented here.
        </Typography>
      </Paper>
    </Container>
  );
};

export default PayrollView;
