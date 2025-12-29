const express = require('express');
const router = express.Router();
const {
  generatePayroll,
  getPayrolls,
  getEmployeePayroll,
  updatePayroll,
  generatePayslip
} = require('../controllers/payrollController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(authorize('admin', 'manager'), getPayrolls)
  .post(authorize('admin'), generatePayroll);

router.get('/employee/:id', getEmployeePayroll);

router.route('/:id')
  .put(authorize('admin'), updatePayroll);

router.get('/:id/payslip', generatePayslip);

module.exports = router;
