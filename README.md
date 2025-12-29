# HR Management System

A full-stack HR and Office Management System built with the MERN stack. This application helps organizations manage employees, track attendance, handle leave requests, process payroll, and organize departments efficiently.

## 🌟 Features

### 👥 Employee Management
- Complete employee database with detailed profiles
- Add, edit, and delete employee records
- Search and filter employees by department, status, or name
- Track employee status (active/inactive/suspended)
- Department assignment and organizational hierarchy

### ⏰ Attendance Management
- Easy clock in/out system with timestamp tracking
- Real-time attendance monitoring
- Work hours calculation
- Attendance history and reports
- Late arrival tracking
- Status indicators (present, absent, late, half-day, work-from-home)

### 🏖️ Leave Management
- Simple leave application process
- Multiple leave types (sick, casual, annual, unpaid, maternity, paternity)
- Leave approval/rejection workflow for managers
- Leave balance tracking by type
- Leave history and calendar view
- Automatic leave days calculation

### 💰 Payroll Management
- Automated salary calculations
- Support for allowances (HRA, transport, medical)
- Deductions tracking (tax, insurance, provident fund)
- Bonus and overtime management
- PDF payslip generation
- Salary history and reports
- Monthly payroll processing

### 📊 Performance Management
- Performance review cycles
- Rating system across multiple parameters
- Goal setting and tracking
- 360-degree feedback support
- Strengths and improvement areas documentation

### 🏢 Department Management
- Create and manage departments
- Department hierarchy support
- Assign department heads
- Track employee counts per department

### 📄 Document Management
- Upload and store employee documents
- Multiple document types (ID proof, certificates, contracts)
- Document expiry tracking
- Confidential document marking

### 🔐 Role-Based Access Control
- Three user roles: Admin, Manager, and Employee
- Admin: Full system access, manage all employees, departments, payroll
- Manager: Team management, approve/reject leaves, monitor team attendance
- Employee: Personal dashboard, apply leaves, mark attendance, view payslips

### 📱 Responsive Design
- Works on desktop, tablet, and mobile devices
- Modern Material-UI interface
- Intuitive navigation
- Clean and professional look

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB Atlas** - Cloud database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **PDFKit** - PDF generation for payslips

### Frontend
- **React.js** - UI library
- **Material-UI (MUI)** - Component library
- **Axios** - HTTP client
- **React Router** - Navigation

## 📋 Prerequisites

Before running this project, make sure you have:
- **Node.js** (v14 or higher)
- **pnpm** (recommended) or npm
- **MongoDB Atlas account** (free tier works perfectly)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd hr-management-system
```

### 2. Install Backend Dependencies
```bash
pnpm install
```

### 3. Install Frontend Dependencies
```bash
cd client
pnpm install
cd ..
```

### 4. Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Sign up for a free account
3. Create a new cluster (M0 Free tier)
4. Create a database user with username and password
5. Add your IP to whitelist (use 0.0.0.0/0 for development)
6. Get your connection string from the "Connect" button

### 5. Configure Environment Variables

Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

Update the `.env` file with your settings:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development

# Email Configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_password

# Frontend URL
CLIENT_URL=http://localhost:3000
```

### 6. Seed the Database

Run this command to create sample data:
```bash
node seed.js
```

This creates:
- 5 Departments (HR, Engineering, Sales, Marketing, Finance)
- 5 Sample employees including admin, manager, and employees

### 7. Start the Application

**Backend** (Terminal 1):
```bash
pnpm run dev
```
Server runs on `http://localhost:5000`

**Frontend** (Terminal 2):
```bash
cd client
pnpm start
```
React app runs on `http://localhost:3000`

## 🔑 Login Credentials

After running seed.js, use these credentials:
- **Admin**: admin@company.com / Admin@123
- **Manager**: manager@company.com / Manager@123  
- **Employee**: srijal@company.com / Employee@123

⚠️ **Important**: Change these credentials in production!

## 📍 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password/:token` - Reset password

### Employees
- `GET /api/employees` - Get all employees
- `GET /api/employees/:id` - Get employee details
- `POST /api/employees` - Create employee (Admin/Manager)
- `PUT /api/employees/:id` - Update employee (Admin/Manager)
- `DELETE /api/employees/:id` - Delete employee (Admin)
- `GET /api/employees/stats` - Get employee statistics (Admin/Manager)

### Attendance
- `POST /api/attendance/clock-in` - Clock in
- `POST /api/attendance/clock-out` - Clock out
- `GET /api/attendance/my-attendance` - Get personal attendance
- `GET /api/attendance/report/:employeeId` - Get attendance report (Manager/Admin)
- `GET /api/attendance` - Get all attendance (Admin/Manager)

### Leave
- `POST /api/leaves` - Apply for leave
- `GET /api/leaves` - Get leaves (filtered by role)
- `GET /api/leaves/:id` - Get leave details
- `PUT /api/leaves/:id/approve` - Approve leave (Manager/Admin)
- `PUT /api/leaves/:id/reject` - Reject leave (Manager/Admin)
- `GET /api/leaves/balance/:employeeId?` - Get leave balance

### Payroll
- `POST /api/payroll` - Generate payroll (Admin)
- `GET /api/payroll` - Get all payroll records (Admin/Manager)
- `GET /api/payroll/employee/:id` - Get employee payroll
- `PUT /api/payroll/:id` - Update payroll (Admin)
- `GET /api/payroll/:id/payslip` - Generate PDF payslip

### Departments
- `GET /api/departments` - Get all departments
- `GET /api/departments/:id` - Get department details
- `POST /api/departments` - Create department (Admin)
- `PUT /api/departments/:id` - Update department (Admin)
- `DELETE /api/departments/:id` - Delete department (Admin)

## 📁 Project Structure

```
hr-management-system/
├── client/                  # React frontend
│   ├── public/
│   └── src/
│       ├── components/      # React components
│       │   ├── Auth/       # Login components
│       │   ├── Dashboard/  # Role-specific dashboards
│       │   ├── Employees/  # Employee management
│       │   ├── Attendance/ # Attendance tracking
│       │   ├── Leave/      # Leave management
│       │   ├── Payroll/    # Payroll views
│       │   ├── Departments/# Department management
│       │   ├── Layout/     # App layout & navigation
│       │   └── Profile/    # User profile
│       ├── utils/          # API utilities
│       ├── App.js
│       └── index.js
├── config/                  # Configuration files
│   └── db.js               # Database connection
├── controllers/            # Route controllers
│   ├── authController.js
│   ├── employeeController.js
│   ├── attendanceController.js
│   ├── leaveController.js
│   ├── payrollController.js
│   └── departmentController.js
├── middleware/             # Custom middleware
│   ├── auth.js            # Authentication middleware
│   └── error.js           # Error handling
├── models/                # Mongoose models
│   ├── User.js
│   ├── Department.js
│   ├── Attendance.js
│   ├── Leave.js
│   ├── Payroll.js
│   ├── PerformanceReview.js
│   └── Document.js
├── routes/                # API routes
│   ├── auth.js
│   ├── employees.js
│   ├── attendance.js
│   ├── leaves.js
│   ├── payroll.js
│   └── departments.js
├── .env                   # Environment variables
├── server.js             # Express server
├── seed.js               # Database seeder
├── package.json
└── README.md
```

## 🎨 Key Features by Role

### Admin Dashboard
- System-wide statistics (total employees, active count, attendance)
- Full employee management
- Department creation and management
- Payroll processing
- System configuration

### Manager Dashboard  
- Team leave approval/rejection
- Team attendance monitoring
- Team member overview
- Pending approval notifications

### Employee Dashboard
- Personal attendance status
- Leave balance overview
- Quick actions (apply leave, mark attendance)
- Payslip access
- Profile management

## 🔧 Development Commands

```bash
# Install dependencies
pnpm install

# Run backend in development mode
pnpm run dev

# Run frontend
cd client && pnpm start

# Run both concurrently
pnpm run dev:full

# Seed database
node seed.js
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure your MongoDB Atlas IP whitelist includes your current IP
- Check that your connection string is correct in `.env`
- Verify your database user credentials

### Frontend Not Loading
- Make sure backend is running on port 5000
- Check that `proxy` in `client/package.json` points to `http://localhost:5000`
- Clear browser cache and reload

### Authentication Errors
- Verify JWT_SECRET is set in `.env`
- Check token expiration settings
- Ensure user exists in database

## 📝 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Feel free to submit issues and pull requests.

## 📧 Support

For questions or support, please open an issue in the repository.

---

**Built with ❤️ using MERN Stack**
