const Attendance = require('../models/Attendance');

// @desc    Clock in
// @route   POST /api/attendance/clock-in
// @access  Private
exports.clockIn = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if already clocked in today
    const existingAttendance = await Attendance.findOne({
      employee: req.user._id,
      date: { $gte: today }
    });

    if (existingAttendance) {
      return res.status(400).json({ message: 'Already clocked in today' });
    }

    const attendance = await Attendance.create({
      employee: req.user._id,
      clockIn: new Date(),
      date: today,
      location: req.body.location,
      ipAddress: req.ip
    });

    res.status(201).json({ success: true, data: attendance });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Clock out
// @route   POST /api/attendance/clock-out
// @access  Private
exports.clockOut = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      employee: req.user._id,
      date: { $gte: today },
      clockOut: null
    });

    if (!attendance) {
      return res.status(400).json({ message: 'No clock-in record found for today' });
    }

    attendance.clockOut = new Date();
    attendance.notes = req.body.notes;
    await attendance.save();

    res.json({ success: true, data: attendance });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get my attendance
// @route   GET /api/attendance/my-attendance
// @access  Private
exports.getMyAttendance = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let query = { employee: req.user._id };

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const attendance = await Attendance.find(query).sort('-date');

    res.json({ success: true, count: attendance.length, data: attendance });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get attendance report
// @route   GET /api/attendance/report/:employeeId
// @access  Private/Manager/Admin
exports.getAttendanceReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const query = { employee: req.params.employeeId };

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const attendance = await Attendance.find(query)
      .populate('employee', 'firstName lastName employeeId')
      .sort('-date');

    const totalDays = attendance.length;
    const presentDays = attendance.filter(a => a.status === 'present').length;
    const lateDays = attendance.filter(a => a.status === 'late').length;
    const totalHours = attendance.reduce((sum, a) => sum + a.workHours, 0);

    res.json({
      success: true,
      data: attendance,
      summary: {
        totalDays,
        presentDays,
        lateDays,
        totalHours: totalHours.toFixed(2),
        averageHours: (totalHours / totalDays).toFixed(2)
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get all attendance (Admin)
// @route   GET /api/attendance
// @access  Private/Admin
exports.getAllAttendance = async (req, res) => {
  try {
    const { date, department } = req.query;
    let query = {};

    if (date) {
      const targetDate = new Date(date);
      targetDate.setHours(0, 0, 0, 0);
      query.date = { $gte: targetDate };
    }

    const attendance = await Attendance.find(query)
      .populate('employee', 'firstName lastName employeeId department')
      .sort('-date');

    res.json({ success: true, count: attendance.length, data: attendance });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
