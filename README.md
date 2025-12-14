# MessManagement Requirements

_All Features Operational_ ✅*System Version: 1.0.0* _Last Updated: December 13, 2025_ ---**You're ready to manage a hostel mess! 🍽️**✅ Google Gemini AI integration ✅ Cloudinary integration ✅ Role-based access control ✅ Full authentication system ✅ Payment verification workflow ✅ AI-powered meal planning ✅ 165 students seeded ✅ Complete mess management system ## 🏆 Achievement Unlocked!---5. Verify MongoDB connection4. Ensure all dependencies installed3. Check server/client console logs2. Verify `.env` configuration1. Check relevant documentation fileFor issues:## 📞 Support---5. **Feedback loop:** Review and respond to student feedback regularly4. **Clear communication:** Use announcements feature to inform students3. **Monitor payments:** Check pending payments daily2. **Update inventory:** Keep inventory quantities current for accurate AI suggestions1. **Regular backups:** Backup MongoDB regularly## 💡 Tips & Best Practices--- - Automated bill generation - Advanced reporting and analytics - Mobile app (React Native) - SMS alerts for payment verification - Email notifications for bill generation3. **Enhancements:** - Set up proper backup system - Enable HTTPS - Configure production environment variables - Set up proper MongoDB Atlas cluster2. **Production deployment:** - Configure actual payment gateways - Add room/hostel information - Update student data with real enrollment numbers1. **Customize for your institution:**## 🌟 Next Steps---- ✅ All role-based features work correctly- ✅ Payment verification workflow completes- ✅ AI suggestions generate meal ideas- ✅ Students can upload payment screenshots- ✅ Manager can create bills for all students- ✅ You can login with any of 165 student accountsYou know everything is working when:## 🎉 Success Indicators---`npm run seed:studentsnpm run seed:clearcd server# Re-seed students`bash### "Students not showing in dropdown"`# Sign up at: https://cloudinary.com# Verify Cloudinary credentials in .env`bash### "Payment screenshot upload fails"`# Get key from: https://aistudio.google.com/app/apikey# Verify GEMINI_API_KEY in .env`bash### "AI suggestions not working"`# Or check your MONGODB_URI in .envmongosh# Check if MongoDB is running`bash### "Cannot connect to database"## 🚨 Troubleshooting---- meals (daily logs)- purchases (from tender)- announcements (from manager)- feedback (from students/rep)- inventory (managed by manager/tender)- menus (created by manager/rep)- bills (created by manager)- users (169 records)**Collections:**- 165 Real Students (from student seed)- 1 Test Student (from basic seed)- 1 Student Representative- 1 Tender- 1 Manager**Total Users: 169**## 📊 Database Summary---5. Try both custom and quick suggestions4. Click "AI Suggestions"3. Go to Menu page2. Add some inventory items (rice, dal, vegetables)1. Login as manager### Test AI Suggestions6. Verify the payment5. Logout, login as manager4. View bill and submit payment proof3. Logout, login as Sudip2. Create bill for Sudip Biswas1. Login as manager### Test Payment Flow`Password: student123Email: sudip.biswas.1@student.mess.com`### Test Student Login## 🧪 Testing---- ✅ Helmet security headers- ✅ CORS protection- ✅ Input validation with Zod- ✅ Secure file uploads to Cloudinary- ✅ Role-based access control- ✅ Password hashing with bcrypt- ✅ JWT-based authentication## 🔐 Security Features---- ✅ Upload invoices- ✅ Log meals served- ✅ View inventory- ✅ Submit purchases### Tender View- ✅ View meals and inventory- ✅ Handle student feedback- ✅ Manage menus- ✅ Get AI meal suggestions- ✅ Verify/reject payment submissions### Student Representative View- ✅ Create announcements- ✅ Handle feedback- ✅ Manage menus and inventory- ✅ Get AI meal suggestions- ✅ View payment screenshots- ✅ Verify/reject payment submissions- ✅ Create bills for all 165 students### Manager View- ✅ View announcements- ✅ Submit feedback- ✅ View weekly menus- ✅ Track payment verification status- ✅ Submit payment proofs with screenshots- ✅ View personal bills### Student View## 🎨 User Interface Features---`npm run seed:students     # All studentsnpm run seed              # Basic users# Seed everything freshnpm run seed:clear && npm run seed:studentscd server# Clear and re-seed students`bash### Database Management`npm run build            # Build for productionnpm run dev              # Start Vite dev server`bash### Frontend (client/)`npm run seed:clear       # Clear all studentsnpm run seed:students    # Seed 165 studentsnpm run seed             # Seed basic usersnpm run dev              # Start development server`bash### Backend (server/)## 🔧 Common Commands---| [QUICK_START_STUDENTS.md](QUICK_START_STUDENTS.md) | Student login quick reference || [PAYMENT_FLOW.md](PAYMENT_FLOW.md) | Payment verification workflow || [AI_MEAL_SUGGESTIONS.md](AI_MEAL_SUGGESTIONS.md) | AI feature documentation || [STUDENT_SEEDING.md](STUDENT_SEEDING.md) | Complete student seeding guide || [README.md](README.md) | Main project documentation ||----------|-------------|| Document | Description |## 📚 Complete Documentation---- Use suggestions to plan your weekly menu- Click **AI Suggestions** to get meal ideas**Get AI help:**6. Submit5. Add items for each day4. Enter week (e.g., "Week of Jan 15, 2024")3. Click **Create Menu**2. Go to **Menus** page1. Login as Manager or Student Rep**Create weekly menus:**### 5. Menu Planning- Update quantities regularly for accurate meal planning- Items with qty > 0 automatically appear in AI suggestions**Use for AI suggestions:**5. Submit4. Enter item name, quantity, and unit3. Click **Add Item**2. Go to **Inventory** page1. Login as Manager or Tender**Add inventory items:**### 4. Inventory Management- Perfect for quick planning- Instant complete meal plan using all available ingredients- Click **Quick Meal Plan\*\***Option B - Quick Meal Plan:**- Get 3-5 detailed meal ideas- Click **Generate AI Suggestions**- Add dietary restrictions (optional)- Specify servings- Choose meal type (breakfast/lunch/dinner/snacks)- Select specific ingredients from inventory**Option A - Custom Selection:**4. Modal opens with options:3. Click **AI Suggestions** button (purple)2. Go to **Menus** or **Inventory** page1. Login as **Manager** or **Student Rep\***\*Get AI-powered meal ideas:**### 3. AI Meal Suggestions6. Bill status updates automatically5. Click **Verify** to approve or **Reject** to decline4. Click **View Screenshot** to see proof3. View submitted payments (pending status)2. Go to Billing page1. Login as manager or student rep**Manager/Rep verifies payment:**6. Submit for verification - Upload screenshot (max 5MB) - Transaction ID - Payment method - Amount paid5. Fill in:4. Click **Submit Payment Proof** on your bill3. Go to Billing page2. Open MessManagement app1. Complete actual payment via UPI/Bank Transfer**Student submits payment:**### 2. Payment Proof Upload4. Click **Submit Payment Proof** for pending bills3. View your bills2. Go to **Billing** page1. Login with your student email**As Student:**6. Submit5. Enter month and amount4. Select student from dropdown (all 165 available)3. Click **Create Bill**2. Go to **Billing** page1. Login as `manager@mess.com`**As Manager:**### 1. Student Bill Management## 🎯 Key Features & How to Use---`GEMINI_API_KEY=your_gemini_api_key_here# Get from: https://aistudio.google.com/app/apikey# Google Gemini AI Configuration (for meal suggestions)CLOUDINARY_API_SECRET=your_api_secret_hereCLOUDINARY_API_KEY=your_api_key_hereCLOUDINARY_CLOUD_NAME=your_cloud_name_here# Get from: https://cloudinary.com# Cloudinary Configuration (for payment screenshots)CLIENT_URL=http://localhost:5173JWT_SECRET=your_random_secret_here_change_in_productionMONGODB_URI=mongodb://localhost:27017/mess_managementPORT=3000# Server Configuration`env### Required `.env` file:## 📋 Environment Configuration---`  ankita.bera.14@student.mess.com     / student123  indrani.singha.5@student.mess.com   / student123  gaurav.jindal.6@student.mess.com    / student123  atanu.basak.2@student.mess.com      / student123  sudip.biswas.1@student.mess.com     / student123Examples:Format:        firstname.lastname.N@student.mess.com / student123`### Student Accounts (165 total)`Student Rep:   rep@mess.com          / password123Tender:        tender@mess.com       / password123Manager:       manager@mess.com      / password123`### Staff Accounts## 🔑 Login Credentials---`# http://localhost:5173# 6. Open browsercd client && npm run dev# Terminal 2:cd server && npm run dev# Terminal 1:# 5. Start serversnpm run seed:students     # Add 165 studentsnpm run seed              # Seed basic userscd server# 4. Seed database# Add your MongoDB URI, JWT secret, and API keys# 3. Configure .env file (see below)cd ../client && npm installcd server && npm install# 2. Install dependenciescd MessManagement# 1. Clone and navigate to project`bash### Setup in 5 Minutes- Internet connection (for AI features and Cloudinary)- MongoDB running- Node.js 18+### Prerequisites## 🚀 Quick Start Guide---- Announcements- Feedback system- Billing and payments- Purchase management- Inventory tracking- Menu management (weekly planning)- User authentication and role-based access#### 4. **Complete Mess Management** ✅- Integrated in Menu and Inventory pages- Available for Managers and Student Representatives- Quick meal plan generator using all available inventory- Custom meal suggestions based on selected ingredients- Google Gemini 2.5 Flash integration#### 3. **AI Meal Suggestions** ✅- Screenshot viewer modal- Status tracking: pending, verified, rejected- Payment rejection with reasons- Payment verification workflow (Manager/Student Rep)- Transaction ID tracking- Cloudinary integration for screenshot uploads#### 2. **Payment Proof System** ✅- Quick access scripts: `npm run seed:students` and `npm run seed:clear`- Default password: `student123`- Unique email addresses auto-generated- **165 real student records** successfully seeded#### 1. **Student Database Seeding** ✅### What's Been Implemented## ✅ System Status: FULLY OPERATIONALA lightweight plan for a hostel mess management system with a React UI, Node/Express backend, and MongoDB database.

## 1) Goals

- Track mess operations across tender (vendor), mess manager, and student representative roles.
- Record purchases, menus, meals served, bills, payments, and feedback.
- Provide simple dashboards per role and a self-service portal for students.

## 2) Roles & Access

- **Tender (Vendor)**: Manage purchase orders, inventory intake, daily production logs, and submit invoices.
- **Mess Manager**: Approve tenders’ purchases, manage menus, oversee inventory, validate invoices, publish notices, and generate reports.
- **Student Representative**: Collect feedback, view meal logs, reconcile bills, and raise issues to the manager.
- **Student (Member)**: View menu, balance, and feedback status; submit complaints/feedback; mark leave for rebate rules.

## 3) Core User Stories

- As a tender, I can log daily purchased items, quantities, and costs, and upload invoices for approval.
- As a manager, I can approve/reject purchases, adjust menus, monitor stock, and finalize monthly bills per student.
- As a student rep, I can gather feedback, view issue status, and confirm that grievances are addressed.
- As a student, I can view my bill, payments, and menu, and submit feedback/complaints.

## 4) Functional Requirements

- **Auth & Accounts**: Email/password login, role-based access; password hashing; JWT-based sessions.
- **User Management**: CRUD for users with roles (manager can assign roles; rep can view limited data).
- **Menu & Meals**: Create weekly menus; record daily meals served; mark special meals/holidays; student leave entries reduce billing if applicable.
- **Procurement & Inventory**: Vendors log purchases; manager approval; stock adjustments; low-stock alerts.
- **Billing**: Monthly bill per student with line items (base charge, extras, rebates, penalties); payment status tracking.
- **Feedback & Issues**: Students/rep submit feedback; manager tracks status, resolution notes, and timestamps.
- **Announcements**: Manager publishes notices (e.g., menu changes, outages).
- **Reports**: Basic summaries: monthly spend vs. budget, per-student cost, top issues, supplier performance.

## 5) Non-Functional Requirements

- **Security**: JWT auth, bcrypt for passwords, role-based guards, input validation, basic rate limiting.
- **Reliability**: Daily backups of MongoDB; idempotent writes where possible.
- **Performance**: API p99 < 500ms for typical operations on hostel-scale data; pagination on lists.
- **Usability**: Mobile-friendly React UI; simple forms and tables; accessible components.
- **Auditability**: Timestamps and actor IDs on purchases, approvals, feedback updates, and billing actions.

## 6) Tech Stack

- **Frontend**: React + a router, lightweight state/query (React Query/RTK Query), component library (e.g., MUI/Tailwind), form validation (React Hook Form + zod).
- **Backend**: Node.js, Express, JWT auth, bcrypt, zod/celebrate for request validation, multer for uploads (invoices), morgan/winston for logging.
- **Database**: MongoDB with Mongoose (or native driver); indices on user email, role, purchase dates, and student IDs.
- **Testing**: Jest/Supertest for backend; Vitest/React Testing Library for frontend.

## 7) Data Model (MongoDB Collections)

- **users**: { name, email, passwordHash, role, status, createdAt }
- **students**: { userId, hostelId, room, enrollmentNo, balance }
- **menus**: { weekOf, itemsByDay, createdBy, status }
- **meals**: { date, mealType, menuId, servedCount, notes }
- **purchases**: { vendorId, items:[{name, qty, unit, price}], total, invoiceUrl, status, approvedBy, approvedAt, createdAt }
- **inventory**: { itemName, qty, unit, reorderLevel, lastUpdated }
- **bills**: { studentId, month, lineItems:[{label, amount}], total, status, payments:[{amount, date}] }
- **feedback**: { studentId?, repId?, category, message, status, resolutionNote, createdAt, updatedAt }
- **announcements**: { title, body, audience, createdBy, createdAt, expiresAt }

## 8) API Surface (draft)

- **Auth**: POST /auth/register, POST /auth/login, POST /auth/logout/refresh.
- **Users/Roles**: GET/POST/PATCH /users; PATCH /users/:id/role.
- **Menu/Meals**: CRUD /menus; POST /meals (daily logs); GET /meals?date=.
- **Procurement**: POST /purchases; PATCH /purchases/:id/approve|reject; GET /inventory.
- **Billing**: GET /bills?studentId=; POST /bills/:id/pay; PATCH /bills/:id/adjust.
- **Feedback**: POST /feedback; PATCH /feedback/:id/status; GET /feedback (role-filtered).
- **Announcements**: CRUD /announcements.

## 9) Frontend Pages (minimum)

- Auth (login/register), Dashboard (role-aware), Menu view, Purchases & Inventory, Feedback/issues, Billing overview (student + manager views), Announcements.

## 10) Environment & Config

Create a `.env` in the project root (placeholders created):

```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/mess_management
JWT_SECRET=change_me
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here
GEMINI_API_KEY=your_gemini_api_key_here
```

**New Features:**

- **Payment Verification**: Students can upload payment screenshots for verification (requires Cloudinary)
- **AI Meal Suggestions**: Managers and student reps can get AI-powered meal ideas using Google Gemini 2.5 Flash (requires Gemini API key)

## 11) Delivery Milestones (simple)

1. Scaffold backend (Express + Mongo connection + auth) and frontend (React scaffold).
2. Implement auth + role guard; seed sample users.1
3. Build core flows: menu/meals, purchases/inventory, billing basics, feedback.
4. Add announcements and reports; polish UI; add tests.

## 12) Running locally (current scaffold)

**Prerequisites:**

- Node.js 18+ installed
- MongoDB running locally or accessible via connection string

**Quick Start:**

1. **Setup environment**: Edit `.env` at project root with your MongoDB connection string and JWT secret:

   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/mess_management
   JWT_SECRET=your_random_secret_here
   CLIENT_URL=http://localhost:5173
   ```

2. **Install dependencies**:

   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

3. **Seed sample users** (recommended):

   **Option A: Basic seeding (4 users)**

   ```bash
   cd server && npm run seed
   ```

   This creates 4 test users:

   - Manager: `manager@mess.com` / `password123`
   - Tender: `tender@mess.com` / `password123`
   - Student Rep: `rep@mess.com` / `password123`
   - Student: `student@mess.com` / `password123`

   **Option B: Full seeding with 165 students**

   ```bash
   cd server
   npm run seed              # Seed basic users first
   npm run seed:students     # Add 165 real student records
   ```

   Students can login with:

   - Email format: `firstname.lastname.N@student.mess.com`
   - Password: `student123`
   - Example: `sudip.biswas.1@student.mess.com` / `student123`

   See `STUDENT_SEEDING.md` for complete student list and details.

4. **Start backend**:

   ```bash
   cd server && npm run dev
   ```

   Server runs on `http://localhost:3000`

5. **Start frontend** (in separate terminal):

   ```bash
   cd client && npm run dev
   ```

   UI runs on `http://localhost:5173`

6. **Login**: Visit `http://localhost:5173/login` and use one of the seeded credentials above.

**Role-Based Access:**

- **Manager**: Can approve purchases, manage menus, view all feedback, create announcements, generate bills, verify payments, get AI meal suggestions.
- **Tender**: Can submit purchase requests, view inventory, log meals served.
- **Student Rep**: Can manage feedback/issues, view meals, communicate with manager, verify payments, get AI meal suggestions.
- **Student**: Can view menu, check bills/balance, submit feedback, upload payment proofs.

Each role sees a customized dashboard and navigation menu.

**AI-Powered Features:**

- Get meal suggestions based on available inventory using Google Gemini 2.5 Flash
- Available in Menu and Inventory pages for managers and student representatives
- See [AI_MEAL_SUGGESTIONS.md](AI_MEAL_SUGGESTIONS.md) for detailed documentation

## 13) Additional Documentation

### Feature Documentation

- **[STUDENT_SEEDING.md](STUDENT_SEEDING.md)** - Complete guide for seeding 165 student records
- **[AI_MEAL_SUGGESTIONS.md](AI_MEAL_SUGGESTIONS.md)** - AI-powered meal suggestions using Gemini 2.5 Flash
- **[PAYMENT_FLOW.md](PAYMENT_FLOW.md)** - Payment proof upload and verification workflow
- **[QUICK_START_STUDENTS.md](QUICK_START_STUDENTS.md)** - Quick reference for student logins

### Available Scripts

**Backend (server/):**

```bash
npm run dev              # Start development server
npm run start            # Start production server
npm run seed             # Seed basic users (manager, tender, rep, student)
npm run seed:students    # Seed 165 student records
npm run seed:clear       # Clear all student records
```

**Frontend (client/):**

```bash
npm run dev              # Start Vite dev server
npm run build            # Build for production
npm run preview          # Preview production build
```

### Database Management

**Students:**

- Total available: 165 students
- Default password: `student123`
- Email format: `firstname.lastname.N@student.mess.com`

**Staff:**

- Manager: `manager@mess.com` / `password123`
- Tender: `tender@mess.com` / `password123`
- Student Rep: `rep@mess.com` / `password123`

### Environment Variables

Required in `.env`:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

# For payment screenshot uploads
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# For AI meal suggestions
GEMINI_API_KEY=your_google_gemini_api_key
```

Get API keys from:

- Cloudinary: https://cloudinary.com
- Google Gemini: https://aistudio.google.com/app/apikey

## 14) Next implementation steps

- Hook frontend to backend APIs (auth, menus, purchases, feedback, billing).
- Add protected routes on the client (role-aware) and persist JWT via cookies or storage.
- Expand API surface for purchases, inventory, billing, feedback per the functional list.
- Add Jest/Supertest tests for critical endpoints; add Vitest/RTL smoke tests for pages.
