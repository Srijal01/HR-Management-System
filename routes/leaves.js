const express = require('express');
const router = express.Router();
const {
  applyLeave,
  getLeaves,
  getLeave,
  approveLeave,
  rejectLeave,
  getLeaveBalance
} = require('../controllers/leaveController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getLeaves)
  .post(applyLeave);

router.get('/balance/:employeeId?', getLeaveBalance);

router.route('/:id')
  .get(getLeave);

router.put('/:id/approve', authorize('admin', 'manager'), approveLeave);
router.put('/:id/reject', authorize('admin', 'manager'), rejectLeave);

module.exports = router;
