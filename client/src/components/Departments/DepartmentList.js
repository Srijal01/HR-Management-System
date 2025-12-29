import React from 'react';
import { Container, Paper, Typography } from '@mui/material';

const DepartmentList = () => {
  return (
    <Container maxWidth="lg">
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Department Management
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Department management features will be implemented here.
        </Typography>
      </Paper>
    </Container>
  );
};

export default DepartmentList;
