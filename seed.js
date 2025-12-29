const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Department = require('./models/Department');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Department.deleteMany();

    console.log('Data cleared...');

    // Create departments
    const departments = await Department.create([
      {
        name: 'Human Resources',
        description: 'Manages employee relations, recruitment, and HR policies'
      },
      {
        name: 'Engineering',
        description: 'Software development and technical operations'
      },
      {
        name: 'Sales',
        description: 'Sales and business development team'
      },
      {
        name: 'Marketing',
        description: 'Marketing and brand management'
      },
      {
        name: 'Finance',
        description: 'Financial planning and accounting'
      }
    ]);

    console.log('Departments created...');

    // Create admin user
    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@company.com',
      password: 'Admin@123',
      employeeId: 'EMP001',
      role: 'admin',
      phone: '+1234567890',
      department: departments[0]._id,
      position: 'System Administrator',
      salary: 100000,
      status: 'active'
    });

    // Create manager
    const manager = await User.create({
      firstName: 'John',
      lastName: 'Manager',
      email: 'manager@company.com',
      password: 'Manager@123',
      employeeId: 'EMP002',
      role: 'manager',
      phone: '+1234567891',
      department: departments[1]._id,
      position: 'Engineering Manager',
      salary: 85000,
      status: 'active'
    });

    // Create employees
    await User.create([
      {
        firstName: 'Srijal',
        lastName: 'Johnson',
        email: 'srijal@company.com',
        password: 'Employee@123',
        employeeId: 'EMP003',
        role: 'employee',
        phone: '+1234567892',
        department: departments[1]._id,
        position: 'Senior Developer',
        manager: manager._id,
        salary: 75000,
        status: 'active'
      },
      {
        firstName: 'Michael',
        lastName: 'Brown',
        email: 'michael@company.com',
        password: 'Employee@123',
        employeeId: 'EMP004',
        role: 'employee',
        phone: '+1234567893',
        department: departments[2]._id,
        position: 'Sales Executive',
        salary: 60000,
        status: 'active'
      },
      {
        firstName: 'Emily',
        lastName: 'Davis',
        email: 'emily@company.com',
        password: 'Employee@123',
        employeeId: 'EMP005',
        role: 'employee',
        phone: '+1234567894',
        department: departments[3]._id,
        position: 'Marketing Specialist',
        salary: 65000,
        status: 'active'
      }
    ]);

    // Update department employee counts
    await Department.findByIdAndUpdate(departments[0]._id, { employeeCount: 1 });
    await Department.findByIdAndUpdate(departments[1]._id, { employeeCount: 2 });
    await Department.findByIdAndUpdate(departments[2]._id, { employeeCount: 1 });
    await Department.findByIdAndUpdate(departments[3]._id, { employeeCount: 1 });

    console.log('Sample data created successfully!');
    console.log('\nLogin Credentials:');
    console.log('Admin: admin@company.com / Admin@123');
    console.log('Manager: manager@company.com / Manager@123');
    console.log('Employee: srijal@company.com / Employee@123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
