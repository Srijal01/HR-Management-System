const express = require('express');
const router = express.Router();
const {
  clockIn,
  clockOut,
  getMyAttendance,
  getAttendanceReport,
  getAllAttendance
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/clock-in', clockIn);
router.post('/clock-out', clockOut);
router.get('/my-attendance', getMyAttendance);
router.get('/report/:employeeId', authorize('admin', 'manager'), getAttendanceReport);
router.get('/', authorize('admin', 'manager'), getAllAttendance);

module.exports = router;
