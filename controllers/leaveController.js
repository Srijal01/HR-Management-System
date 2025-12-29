const Leave = require('../models/Leave');

// @desc    Apply for leave
// @route   POST /api/leaves
// @access  Private
exports.applyLeave = async (req, res) => {
  try {
    const leave = await Leave.create({
      employee: req.user._id,
      ...req.body
    });

    res.status(201).json({ success: true, data: leave });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get all leaves
// @route   GET /api/leaves
// @access  Private
exports.getLeaves = async (req, res) => {
  try {
    const { status, leaveType, employeeId } = req.query;
    let query = {};

    // If not admin/manager, show only own leaves
    if (req.user.role === 'employee') {
      query.employee = req.user._id;
    } else if (employeeId) {
      query.employee = employeeId;
    }

    if (status) query.status = status;
    if (leaveType) query.leaveType = leaveType;

    const leaves = await Leave.find(query)
      .populate('employee', 'firstName lastName employeeId')
      .populate('approvedBy', 'firstName lastName')
      .sort('-createdAt');

    res.json({ success: true, count: leaves.length, data: leaves });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get single leave
// @route   GET /api/leaves/:id
// @access  Private
exports.getLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id)
      .populate('employee', 'firstName lastName employeeId email')
      .populate('approvedBy', 'firstName lastName');

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave not found' });
    }

    // Check if user has permission to view this leave
    if (req.user.role === 'employee' && leave.employee._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ success: true, data: leave });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Approve leave
// @route   PUT /api/leaves/:id/approve
// @access  Private/Manager/Admin
exports.approveLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave not found' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ message: 'Leave is already processed' });
    }

    leave.status = 'approved';
    leave.approvedBy = req.user._id;
    leave.approvedDate = Date.now();
    await leave.save();

    res.json({ success: true, data: leave });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Reject leave
// @route   PUT /api/leaves/:id/reject
// @access  Private/Manager/Admin
exports.rejectLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave not found' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ message: 'Leave is already processed' });
    }

    leave.status = 'rejected';
    leave.approvedBy = req.user._id;
    leave.approvedDate = Date.now();
    leave.rejectionReason = req.body.reason;
    await leave.save();

    res.json({ success: true, data: leave });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get leave balance
// @route   GET /api/leaves/balance/:employeeId
// @access  Private
exports.getLeaveBalance = async (req, res) => {
  try {
    const employeeId = req.params.employeeId || req.user._id;
    const currentYear = new Date().getFullYear();

    const leaves = await Leave.find({
      employee: employeeId,
      status: 'approved',
      startDate: {
        $gte: new Date(currentYear, 0, 1),
        $lte: new Date(currentYear, 11, 31)
      }
    });

    const leaveByType = leaves.reduce((acc, leave) => {
      if (!acc[leave.leaveType]) {
        acc[leave.leaveType] = 0;
      }
      acc[leave.leaveType] += leave.days;
      return acc;
    }, {});

    // Default leave allocations (can be customized)
    const allocations = {
      sick: 10,
      casual: 12,
      annual: 20,
      unpaid: 0
    };

    const balance = {};
    for (const [type, allocated] of Object.entries(allocations)) {
      balance[type] = {
        allocated,
        used: leaveByType[type] || 0,
        remaining: allocated - (leaveByType[type] || 0)
      };
    }

    res.json({ success: true, data: balance });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
