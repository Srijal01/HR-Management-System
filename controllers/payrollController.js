const Payroll = require('../models/Payroll');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// @desc    Generate payroll
// @route   POST /api/payroll
// @access  Private/Admin
exports.generatePayroll = async (req, res) => {
  try {
    const { employeeId, month, year } = req.body;

    // Check if payroll already exists
    const existingPayroll = await Payroll.findOne({ employee: employeeId, month, year });
    if (existingPayroll) {
      return res.status(400).json({ message: 'Payroll already generated for this period' });
    }

    // Get employee details
    const employee = await User.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Get attendance for the month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    
    const attendance = await Attendance.find({
      employee: employeeId,
      date: { $gte: startDate, $lte: endDate }
    });

    const workingDays = new Date(year, month, 0).getDate();
    const presentDays = attendance.filter(a => 
      ['present', 'late', 'work-from-home'].includes(a.status)
    ).length;

    // Create payroll
    const payroll = await Payroll.create({
      employee: employeeId,
      month,
      year,
      basicSalary: employee.salary,
      workingDays,
      presentDays,
      ...req.body
    });

    res.status(201).json({ success: true, data: payroll });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get payroll records
// @route   GET /api/payroll
// @access  Private/Admin
exports.getPayrolls = async (req, res) => {
  try {
    const { month, year, status } = req.query;
    let query = {};

    if (month) query.month = month;
    if (year) query.year = year;
    if (status) query.status = status;

    const payrolls = await Payroll.find(query)
      .populate('employee', 'firstName lastName employeeId')
      .sort('-year -month');

    res.json({ success: true, count: payrolls.length, data: payrolls });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get employee payroll
// @route   GET /api/payroll/employee/:id
// @access  Private
exports.getEmployeePayroll = async (req, res) => {
  try {
    const employeeId = req.params.id;

    // Check if user has permission
    if (req.user.role === 'employee' && employeeId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const payrolls = await Payroll.find({ employee: employeeId })
      .sort('-year -month');

    res.json({ success: true, count: payrolls.length, data: payrolls });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update payroll status
// @route   PUT /api/payroll/:id
// @access  Private/Admin
exports.updatePayroll = async (req, res) => {
  try {
    const payroll = await Payroll.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('employee', 'firstName lastName');

    if (!payroll) {
      return res.status(404).json({ message: 'Payroll not found' });
    }

    res.json({ success: true, data: payroll });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Generate payslip PDF
// @route   GET /api/payroll/:id/payslip
// @access  Private
exports.generatePayslip = async (req, res) => {
  try {
    const payroll = await Payroll.findById(req.params.id)
      .populate('employee', 'firstName lastName employeeId email position');

    if (!payroll) {
      return res.status(404).json({ message: 'Payroll not found' });
    }

    // Check permission
    if (req.user.role === 'employee' && 
        payroll.employee._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Create PDF
    const doc = new PDFDocument();
    const filename = `payslip_${payroll.employee.employeeId}_${payroll.month}_${payroll.year}.pdf`;
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('PAYSLIP', { align: 'center' });
    doc.moveDown();
    
    // Employee Details
    doc.fontSize(12);
    doc.text(`Employee: ${payroll.employee.firstName} ${payroll.employee.lastName}`);
    doc.text(`Employee ID: ${payroll.employee.employeeId}`);
    doc.text(`Position: ${payroll.employee.position || 'N/A'}`);
    doc.text(`Period: ${payroll.month}/${payroll.year}`);
    doc.moveDown();

    // Earnings
    doc.fontSize(14).text('EARNINGS', { underline: true });
    doc.fontSize(10);
    doc.text(`Basic Salary: $${payroll.basicSalary}`);
    doc.text(`HRA: $${payroll.allowances.hra}`);
    doc.text(`Transport Allowance: $${payroll.allowances.transport}`);
    doc.text(`Medical Allowance: $${payroll.allowances.medical}`);
    doc.text(`Other Allowances: $${payroll.allowances.other}`);
    doc.text(`Bonuses: $${payroll.bonuses}`);
    doc.text(`Overtime: $${payroll.overtime.amount}`);
    doc.moveDown();

    // Deductions
    doc.fontSize(14).text('DEDUCTIONS', { underline: true });
    doc.fontSize(10);
    doc.text(`Tax: $${payroll.deductions.tax}`);
    doc.text(`Insurance: $${payroll.deductions.insurance}`);
    doc.text(`Provident Fund: $${payroll.deductions.providentFund}`);
    doc.text(`Other Deductions: $${payroll.deductions.other}`);
    doc.moveDown();

    // Summary
    doc.fontSize(14).text('SUMMARY', { underline: true });
    doc.fontSize(12);
    doc.text(`Gross Salary: $${payroll.grossSalary}`);
    doc.text(`Net Salary: $${payroll.netSalary}`, { bold: true });
    doc.moveDown();
    
    doc.text(`Working Days: ${payroll.workingDays}`);
    doc.text(`Present Days: ${payroll.presentDays}`);

    doc.end();
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
