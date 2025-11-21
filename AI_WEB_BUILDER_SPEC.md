# Clinical Management System - AI Web Builder Specification

## Project Overview

A comprehensive clinical/hospital management system built with Next.js 16, React 19, and Supabase. The system manages patients, doctors, appointments, invoices, services, and staff with a modern, responsive sidebar layout.

---

## Technology Stack

### Core Framework

- **Next.js 16.0.1** (App Router with /app directory)
- **React 19.2.0** with React DOM 19.2.0
- **JavaScript (JSX)** - No TypeScript/TSX
- **Tailwind CSS 3.4.17** for styling
- **PostCSS & Autoprefixer** for CSS processing

### Backend & Database

- **Supabase** (@supabase/supabase-js ^2.79.0)
  - PostgreSQL database
  - Row Level Security (RLS)
  - Real-time subscriptions
  - Storage for file uploads

### Authentication & Security

- **bcryptjs** (^3.0.3) for password hashing
- **jsonwebtoken** (^9.0.2) for JWT tokens
- **Custom auth system** (not Supabase Auth)
- **In-memory rate limiting** for login attempts

### UI & Icons

- **Lucide React** (^0.552.0) for modern icons
- **Recharts** (^3.3.0) for analytics charts
- **date-fns** (^4.1.0) for date formatting

### Form Validation & Security

- **validator** (^13.15.23) for input validation
- **isomorphic-dompurify** (^2.31.0) for XSS prevention
- **dompurify** (^3.3.0)

### Document Generation

- **jsPDF** (^3.0.3) for PDF generation
- **jspdf-autotable** (^5.0.2) for tables in PDFs
- **html2canvas** (^1.4.1) for screenshots
- **ExcelJS** (^4.4.0) for Excel export
- **xlsx** (^0.18.5) for spreadsheet handling

### Desktop Support (Optional)

- **Electron** (^29.0.0) for desktop app
- **electron-builder** (^26.0.12) for packaging

---

## Application Architecture

### Directory Structure

```
/app                    # Next.js App Router pages
  /api                  # API routes
    /auth               # Authentication endpoints
    /storage            # File upload endpoints
  /analytics            # Analytics dashboard
  /appointments         # Appointments management
  /dashboard            # Main dashboard
  /doctors              # Doctors management
  /invoices             # Invoicing & billing
  /login                # Login page
  /patients             # Patients management
  /services             # Services/procedures
  /settings             # System settings
  /staff                # Staff management
  layout.js             # Root layout
  page.js               # Root redirect
  globals.css           # Global styles

/lib                    # Core utilities
  auth.js               # Authentication helpers
  AuthContext.js        # Auth state provider
  ClinicSettingsContext.js  # Settings provider
  logger.js             # Logging utility
  rateLimiter.js        # Rate limiting
  supabase.js           # Database client & helpers
  validation.js         # Input validation

/hooks                  # Custom React hooks
  useData.js            # Data fetching hooks
  useDebounce.js        # Debounce hook

/src
  /features             # Feature modules
    /appointments/components
    /doctors/components
    /invoices/components
    /patients/components
    /services/components
    /settings/components
    /staff/components
  /shared               # Shared components
    /components
      /layout           # Layout components
      /ui               # Reusable UI components
    /utils              # Utility functions

/electron (optional)    # Desktop app files
/public                 # Static assets
/scripts               # Utility scripts
```

---

## Layout Design Specification

### Overall Layout Pattern

**Primary Layout:** Sidebar + Main Content Area

```
┌─────────────────────────────────────────────────┐
│  [Sidebar - 16rem width]  │  [Main Content]    │
│  - Logo & Clinic Name     │  - Top Navigation  │
│  - Navigation Menu        │  - Breadcrumbs     │
│  - User Profile           │  - Page Content    │
│  - Settings               │  - Tables/Forms    │
│  - Logout                 │  - Modals/Drawers  │
│                           │                    │
│  (Fixed, scrollable)      │  (Scrollable)      │
└─────────────────────────────────────────────────┘
```

### Sidebar Specifications

- **Width:** 16rem (256px) on desktop
- **Behavior:**
  - Fixed position on desktop
  - Collapsible/toggleable on mobile (slides in from left)
  - Persists across all pages except login
- **Sections:**
  1. **Header:** Clinic logo + name (dynamic from settings)
  2. **Navigation Menu:** Icon + label links
  3. **User Profile:** Avatar + name + role
  4. **Footer:** Settings link + logout button

### Navigation Menu Items

1. 📊 **Dashboard** → /dashboard
2. 👥 **Patients** → /patients
3. 🩺 **Doctors** → /doctors
4. 📅 **Appointments** → /appointments
5. 💰 **Invoices** → /invoices
6. 🏥 **Services** → /services
7. 👔 **Staff** → /staff
8. 📈 **Analytics** → /analytics
9. ⚙️ **Settings** → /settings

### Main Content Area

- **Top Bar:**
  - Breadcrumb navigation
  - Search bar (global)
  - Notification icon
  - User avatar dropdown
- **Content:**
  - Page title with action buttons (e.g., "Add New Patient")
  - Filters/search (if applicable)
  - Data tables or cards
  - Pagination

### Responsive Behavior

- **Desktop (≥1024px):** Sidebar always visible
- **Tablet (768px-1023px):** Sidebar collapsible with toggle button
- **Mobile (<768px):**
  - Sidebar hidden by default
  - Hamburger menu to open sidebar overlay
  - Bottom navigation for key actions

---

## Database Schema

### Tables Overview

#### 1. **users**

```sql
- id (uuid, primary key)
- email (text, unique)
- password (text) -- bcrypt hashed
- name (text)
- role (text) -- 'admin', 'doctor', 'staff'
- avatar_url (text, nullable)
- is_active (boolean, default true)
- last_login (timestamp)
- created_at (timestamp)
- updated_at (timestamp)
```

#### 2. **patients**

```sql
- id (uuid, primary key)
- mr_number (text, unique) -- Auto-generated: MR-YYYY-XXXX
- name (text)
- gender (text) -- 'Male', 'Female', 'Other'
- age (integer, nullable)
- date_of_birth (date, nullable)
- phone (text)
- email (text, nullable)
- address (text, nullable)
- city (text, nullable)
- cnic (text, nullable)
- emergency_contact (text, nullable)
- blood_group (text, nullable)
- medical_history (text, nullable)
- allergies (text, nullable)
- created_at (timestamp)
- updated_at (timestamp)
```

#### 3. **doctors**

```sql
- id (uuid, primary key)
- name (text)
- email (text, unique)
- phone (text)
- gender (text)
- specialization (text)
- qualification (text)
- department (text)
- license_number (text, nullable)
- experience_years (integer)
- consultation_fee (numeric)
- city (text)
- date_of_joining (date)
- about (text, nullable)
- working_hours (jsonb) -- Array of {day, start_time, end_time}
- status (text, default 'Active') -- 'Active', 'On Leave', 'Inactive'
- created_at (timestamp)
- updated_at (timestamp)
```

#### 4. **appointments**

```sql
- id (uuid, primary key)
- patient_id (uuid, foreign key → patients)
- doctor_id (uuid, foreign key → doctors)
- appointment_date (timestamp with time zone)
- reason (text, nullable)
- status (text) -- 'Scheduled', 'Completed', 'Cancelled', 'No Show'
- consultation_fee (numeric)
- paid_amount (numeric, default 0)
- payment_status (text) -- 'Pending', 'Paid', 'Partially Paid', 'Not Applicable'
- payment_method (text, nullable) -- 'Cash', 'Card', 'Bank Transfer', 'Insurance', 'Other'
- notes (text, nullable)
- created_at (timestamp)
- updated_at (timestamp)
```

#### 5. **services**

```sql
- id (uuid, primary key)
- name (text)
- description (text, nullable)
- service_type (text) -- 'Lab Test', 'Imaging', 'Procedure', 'Consultation', 'Other'
- fee (numeric)
- department (text, nullable)
- status (text, default 'Active') -- 'Active', 'Inactive'
- created_at (timestamp)
- updated_at (timestamp)
```

#### 6. **staff**

```sql
- id (uuid, primary key)
- name (text)
- email (text, unique)
- phone (text)
- gender (text)
- role (text) -- 'Receptionist', 'Nurse', 'Technician', 'Admin', 'Other'
- department (text, nullable)
- salary (numeric, nullable)
- date_of_joining (date)
- status (text, default 'Active') -- 'Active', 'On Leave', 'Inactive'
- created_at (timestamp)
- updated_at (timestamp)
```

#### 7. **invoices**

```sql
- id (uuid, primary key)
- invoice_number (text, unique) -- Auto-generated: INV-YYYY-XXXXXX
- patient_id (uuid, foreign key → patients)
- doctor_id (uuid, nullable, foreign key → doctors)
- invoice_date (date)
- total_amount (numeric)
- discount (numeric, default 0)
- tax (numeric, default 0)
- net_amount (numeric)
- paid_amount (numeric, default 0)
- outstanding_amount (numeric)
- status (text) -- 'Draft', 'Pending', 'Paid', 'Partially Paid', 'Cancelled'
- payment_method (text, nullable)
- notes (text, nullable)
- created_at (timestamp)
- updated_at (timestamp)
```

#### 8. **invoice_items**

```sql
- id (uuid, primary key)
- invoice_id (uuid, foreign key → invoices)
- service_id (uuid, nullable, foreign key → services)
- appointment_id (uuid, nullable, foreign key → appointments)
- charge_id (uuid, nullable, foreign key → patient_charges)
- description (text)
- quantity (integer, default 1)
- unit_price (numeric)
- amount (numeric)
- created_at (timestamp)
```

#### 9. **patient_charges**

```sql
- id (uuid, primary key)
- patient_id (uuid, foreign key → patients)
- service_id (uuid, nullable, foreign key → services)
- prescribed_by (uuid, nullable, foreign key → doctors)
- charge_date (date)
- charge_type (text) -- 'Service', 'Medication', 'Lab Test', 'Procedure', 'Other'
- description (text)
- quantity (integer, default 1)
- unit_price (numeric)
- total_amount (numeric)
- outstanding_amount (numeric)
- payment_status (text) -- 'Pending', 'Paid', 'Partially Paid'
- notes (text, nullable)
- created_at (timestamp)
- updated_at (timestamp)
```

#### 10. **settings**

```sql
- id (uuid, primary key)
- category (text) -- 'clinic', 'appointments', 'invoices', 'system'
- setting_key (text)
- setting_value (text)
- setting_type (text) -- 'string', 'number', 'boolean', 'json'
- created_at (timestamp)
- updated_at (timestamp)
- UNIQUE(category, setting_key)
```

**Common Settings:**

- `clinic.clinic_name` (string)
- `clinic.address` (string)
- `clinic.phone` (string)
- `clinic.email` (string)
- `clinic.logo_url` (string)
- `clinic.registration_number` (string)
- `appointments.appointment_gap_minutes` (number, default: 15)
- `invoices.tax_percentage` (number, default: 0)

---

## Authentication Flow

### Login Process

1. **Endpoint:** `POST /api/auth/login`
2. **Input:** `{email, password}`
3. **Process:**
   - Check rate limiting (5 attempts per 15 minutes per email)
   - Fetch user by email (active users only)
   - Compare password with bcrypt hash
   - Generate JWT token (24h expiry)
   - Update last_login timestamp
4. **Response:** `{success: true, token, user: {id, email, name, role, avatar_url}}`
5. **Storage:**
   - localStorage: `authToken`
   - Cookie: `authToken` (SameSite=Strict, max-age=86400)

### Token Verification

1. **Endpoint:** `POST /api/auth/verify`
2. **Input:** `{token}`
3. **Process:** Verify JWT signature and expiry
4. **Response:** `{valid: true/false, payload, error?}`

### Password Verification

1. **Endpoint:** `POST /api/auth/verify-password`
2. **Input:** `{email, password}`
3. **Used for:** Re-authentication before sensitive actions

### Client-Side Auth State

- **Context:** `AuthProvider` wraps entire app
- **Hook:** `useAuth()` provides `{user, login, logout, isAuthenticated, loading}`
- **Protection:** All pages except `/login` check `isAuthenticated`

---

## API Routes Structure

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/verify` - Verify JWT token
- `POST /api/auth/verify-password` - Verify password

### Storage

- `POST /api/storage/upload` - Upload files (logo, documents)
- `POST /api/storage/create-bucket` - Disabled (manual bucket creation)

### Data Access Pattern

**All CRUD operations use client-side Supabase SDK:**

- Queries: `db.patients.getAll()`, `db.doctors.getById(id)`, etc.
- Mutations: `db.appointments.create()`, `db.invoices.update(id, data)`, etc.
- No separate REST API for data operations

---

## Component Architecture

### Shared UI Components

#### 1. **Button** (`/src/shared/components/ui/Button.js`)

**Props:**

```javascript
{
  children,          // Button text/content
  variant,           // 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'outline' | 'ghost'
  size,              // 'sm' | 'md' | 'lg'
  loading,           // boolean
  disabled,          // boolean
  icon,              // Lucide icon component
  iconPosition,      // 'left' | 'right'
  className,         // Additional classes
  ...props           // Other HTML button props
}
```

#### 2. **Modal** (`/src/shared/components/ui/Modal.js`)

**Features:**

- Backdrop with blur effect
- Smooth fade-in/fade-out transitions
- Close on backdrop click (configurable)
- Fixed header with close button
- Scrollable body (max-height: 75vh)
- Size variants: sm, md, lg, xl, 2xl

**Props:**

```javascript
{
  isOpen, // boolean
    onClose, // () => void
    title, // string
    children, // Content
    size, // 'sm' | 'md' | 'lg' | 'xl' | '2xl'
    closeOnBackdropClick; // boolean (default: true)
}
```

#### 3. **Drawer** (`/src/shared/components/ui/Drawer.js`)

**Features:**

- Slides in from right side
- Backdrop with blur
- Smooth slide + fade animations
- Auto-closes other drawers when one opens
- Fixed header and optional footer
- Escape key to close

**Props:**

```javascript
{
  isOpen,
    onClose,
    title,
    children,
    size, // 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
    closeOnBackdropClick,
    footer; // Optional footer content
}
```

#### 4. **Toast** (`/src/shared/components/ui/Toast.js`)

**Provider Pattern:**

```javascript
<ToastProvider>{children}</ToastProvider>
```

**Hook Usage:**

```javascript
const toast = useToast();
toast.success("Operation successful");
toast.error("Something went wrong");
toast.warning("Please review");
toast.info("FYI: Information");
```

**Features:**

- Auto-dismisses (4-6 seconds based on type)
- Slide-in animation from right
- Stacked notifications
- Color-coded by type
- Close button

#### 5. **SearchableSelect** (`/src/shared/components/ui/SearchableSelect.js`)

**Features:**

- Dropdown with search input
- Keyboard navigation
- Click-outside to close
- Primary and secondary display fields
- Disabled options support

**Props:**

```javascript
{
  options, // Array of objects
    value, // Current selected value
    onChange, // (value) => void
    placeholder, // "Select..."
    searchPlaceholder, // "Search..."
    displayKey, // 'name' | 'label' (primary display)
    valueKey, // 'id' | 'value' (value field)
    secondaryKey, // 'mr_number' | 'email' (secondary display)
    disabled,
    required,
    className;
}
```

#### 6. **Pagination** (`/src/shared/components/ui/Pagination.js`)

**Features:**

- First/previous/next/last navigation
- Page number buttons (smart ellipsis)
- Items per page selector
- Shows current range (e.g., "Showing 1 to 10 of 100")

**Props:**

```javascript
{
  currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    onPageChange,
    onItemsPerPageChange,
    itemsPerPageOptions; // [5, 10, 20, 50, 100]
}
```

#### 7. **DateRangePicker** (`/src/shared/components/ui/DateRangePicker.js`)

**Features:**

- Calendar view with month navigation
- Range selection (start + end date)
- Hover preview of range
- Quick presets: Today, Last 7 Days, Last 30 Days
- Visual highlighting of selected range

**Props:**

```javascript
{
  startDate,
    endDate,
    onDateChange, // (startDate, endDate) => void
    onClose;
}
```

#### 8. **PersonAvatar** (`/src/shared/components/ui/PersonAvatar.js`)

**Features:**

- SVG-based avatars
- Role-specific illustrations (patient, doctor, staff)
- Gender-specific variations
- Fallback to image URL if provided

**Props:**

```javascript
{
  role, // 'patient' | 'doctor' | 'staff'
    gender, // 'male' | 'female' | 'other'
    size, // 'sm' | 'md' | 'lg' | 'xl'
    imageUrl, // Optional image URL
    className;
}
```

#### 9. **ConfirmDialog** (`/src/shared/components/ui/ConfirmDialog.js`)

**Features:**

- Modal confirmation for destructive actions
- Customizable title, message, buttons
- Async/await support
- Variant styling (danger, warning, info)

#### 10. **StatCard** (`/src/shared/components/ui/StatCard.js`)

**Features:**

- Icon + title + value display
- Gradient backgrounds
- Optional trend indicator
- Hover animations

#### 11. **CalendarView** (`/src/shared/components/ui/CalendarView.js`)

**Features:**

- Monthly calendar grid
- Event display on dates
- Navigation between months
- Click handlers for dates

### Layout Components

#### **Sidebar** (`/src/shared/components/layout/Sidebar.js`)

**Features:**

- Dynamic clinic logo and name from settings
- Active route highlighting
- Collapsible navigation items
- Dropdown menus for nested routes
- Responsive (fixed on desktop, overlay on mobile)
- User profile section
- Logout button

**Structure:**

```javascript
<aside className="w-64 fixed left-0 top-0 h-full bg-white border-r shadow-lg">
  {/* Logo & Clinic Name */}
  <div className="p-6">
    <img src={clinicSettings?.logo_url} alt="Logo" />
    <h1>{clinicSettings?.clinic_name}</h1>
  </div>

  {/* Navigation */}
  <nav className="px-4">
    {navigationItems.map((item) => (
      <NavLink key={item.path} {...item} />
    ))}
  </nav>

  {/* User Profile */}
  <div className="absolute bottom-0 w-full p-4">
    <div className="flex items-center gap-3">
      <PersonAvatar {...user} />
      <div>
        <p>{user.name}</p>
        <p className="text-sm text-slate-500">{user.role}</p>
      </div>
    </div>
    <button onClick={logout}>Logout</button>
  </div>
</aside>
```

#### **DynamicFavicon** (`/src/shared/components/DynamicFavicon.js`)

**Purpose:** Updates browser favicon based on clinic logo from settings
**Behavior:** Client-side only, updates DOM meta tags

#### **ErrorBoundary** (`/src/shared/components/ErrorBoundary.js`)

**Purpose:** Catches React errors and displays fallback UI
**Features:**

- Shows error message
- Stack trace in development
- "Try Again" and "Go Home" buttons

---

## Feature Modules

### 1. Dashboard (`/app/dashboard`)

**Layout:**

```
┌─────────────────────────────────────────┐
│  Dashboard                              │
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐      │
│  │  📊 │ │  👥 │ │  🩺 │ │  📅 │      │
│  │  120 │ │  450 │ │  25 │ │  18 │      │
│  │Stats│ │Ptnt.│ │Docs.│ │Appt.│      │
│  └─────┘ └─────┘ └─────┘ └─────┘      │
│                                         │
│  Recent Appointments                    │
│  ┌───────────────────────────────────┐ │
│  │ Time | Patient | Doctor | Status  │ │
│  │ ...                               │ │
│  └───────────────────────────────────┘ │
│                                         │
│  Quick Actions                          │
│  [+ New Patient] [+ Appointment]       │
└─────────────────────────────────────────┘
```

**Components:**

- StatCard grid (4 cards: Total Patients, Total Doctors, Today's Appointments, Pending Invoices)
- Recent appointments table
- Quick action buttons
- Optional: Today's schedule timeline

### 2. Patients (`/app/patients`)

**Main Page Layout:**

```
┌─────────────────────────────────────────┐
│  Patients              [+ Add Patient]  │
│  ┌─────────┐  [Search: ___________]    │
│  │Filters  │                            │
│  │Gender   │  Patient List Table        │
│  │City     │  ┌─────────────────────┐  │
│  └─────────┘  │MR# │Name│Age│Actions│  │
│               │MR-001│John│35│[View]│  │
│               └─────────────────────┘  │
│               [< 1 2 3 ... >]          │
└─────────────────────────────────────────┘
```

**Features:**

- Search by name, MR number, phone
- Filter by gender, city
- Pagination
- Actions: View, Edit, Delete

**Add Patient Modal (Drawer):**

```javascript
<Drawer isOpen={isOpen} onClose={onClose} title="Add New Patient" size="xl">
  <form>
    {/* Personal Information Section */}
    <div className="bg-gradient-to-br from-primary/5...">
      <h3>Personal Information</h3>
      <input name="name" required />
      <select name="gender" />
      <input name="date_of_birth" type="date" />
      <input name="phone" required />
      <input name="email" />
      <input name="cnic" />
    </div>

    {/* Address Section */}
    <div className="bg-gradient-to-br from-secondary/5...">
      <h3>Address</h3>
      <textarea name="address" />
      <input name="city" />
    </div>

    {/* Medical Information Section */}
    <div className="bg-gradient-to-br from-primary/5...">
      <h3>Medical Information</h3>
      <select name="blood_group" />
      <input name="emergency_contact" />
      <textarea name="medical_history" />
      <textarea name="allergies" />
    </div>

    <div className="flex gap-3">
      <button type="button" onClick={onClose}>
        Cancel
      </button>
      <button type="submit">Add Patient</button>
    </div>
  </form>
</Drawer>
```

**Sub-pages:**

- `/patients/add` - Standalone add patient page
- `/patients/form-designer` - Custom form builder

### 3. Doctors (`/app/doctors`)

**Main Page Layout:**

```
┌─────────────────────────────────────────┐
│  Doctors               [+ Add Doctor]   │
│  ┌─────────┐  [Search: ___________]    │
│  │Filters  │                            │
│  │Special. │  Doctor Cards/List         │
│  │Status   │  ┌─────────────────────┐  │
│  └─────────┘  │ 👨‍⚕️ Dr. Ahmed      │  │
│               │ Cardiologist        │  │
│               │ 15 years exp        │  │
│               │ [View] [Edit]       │  │
│               └─────────────────────┘  │
└─────────────────────────────────────────┘
```

**Features:**

- Card view (default) or table view toggle
- Search by name, specialization
- Filter by specialization, status
- Working hours display

**Add Doctor Modal:**

- Personal info (name, email, phone, gender)
- Professional info (specialization, qualification, department, license, experience, fee)
- Working hours (dynamic multi-select with day, start_time, end_time)
- City and date of joining

### 4. Appointments (`/app/appointments`)

**Main Page Layout:**

```
┌─────────────────────────────────────────┐
│  Appointments      [+ Schedule]         │
│  ┌─────────┐  [Search/Filter]          │
│  │Date     │                            │
│  │Doctor   │  Appointment List          │
│  │Status   │  ┌─────────────────────┐  │
│  └─────────┘  │Time│Pt│Dr│Status│$│  │
│               │9:00│...│...│...│500│  │
│               └─────────────────────┘  │
│  [Calendar View] [List View]           │
└─────────────────────────────────────────┘
```

**Features:**

- List view and calendar view toggle
- Filter by date, doctor, status
- Color-coded status badges
- Time conflict warnings

**Add Appointment Modal:**

- Patient selection (searchable)
- Doctor selection (searchable)
- Date & time picker (datetime-local)
- Reason for visit
- Consultation fee (auto-filled from doctor)
- Payment information (paid amount, status, method)
- Real-time conflict detection

**Conflict Detection:**

- Checks appointments within configurable gap (default 15 minutes)
- Visual warning if conflict detected
- Prevents booking overlapping appointments

### 5. Invoices (`/app/invoices`)

**Main Page Layout:**

```
┌─────────────────────────────────────────┐
│  Invoices          [+ Create Invoice]   │
│  ┌─────────┐  [Search: ___________]    │
│  │Status   │                            │
│  │Date     │  Invoice List              │
│  └─────────┘  ┌─────────────────────┐  │
│               │#│Date│Pt│Amt│Status│  │
│               │INV-001│...│...│...│  │
│               └─────────────────────┘  │
└─────────────────────────────────────────┘
```

**Features:**

- Auto-generated invoice numbers (INV-YYYY-XXXXXX)
- Status: Draft, Pending, Paid, Partially Paid, Cancelled
- Print/download as PDF
- Payment tracking

**Create Invoice Modal:**

1. **Patient Selection**
2. **Unpaid Items Display:**
   - Unpaid appointments (consultations)
   - Unpaid charges (services/procedures)
   - Select items to include
3. **Additional Charges:**
   - Add custom line items
   - Select from services catalog
4. **Calculations:**
   - Subtotal
   - Discount
   - Tax
   - Net amount
5. **Payment:**
   - Paid amount
   - Payment method
   - Outstanding balance

**Invoice Print Layout:**

- Clinic header (logo, name, address, contact)
- Invoice number and date
- Patient details
- Doctor details (if applicable)
- Itemized list (description, qty, unit price, amount)
- Totals (subtotal, discount, tax, net, paid, outstanding)
- Footer with terms and signature lines

### 6. Services (`/app/services`)

**Main Page Layout:**

```
┌─────────────────────────────────────────┐
│  Services          [+ Add Service]      │
│  ┌─────────┐  [Search: ___________]    │
│  │Type     │                            │
│  │Dept     │  Service List              │
│  └─────────┘  ┌─────────────────────┐  │
│               │Name│Type│Fee│Actions│  │
│               │CT Scan│Img│5000│...│  │
│               └─────────────────────┘  │
└─────────────────────────────────────────┘
```

**Service Types:**

- Lab Test
- Imaging
- Procedure
- Consultation
- Other

**Features:**

- CRUD operations
- Fee management
- Department categorization
- Active/Inactive status

### 7. Staff (`/app/staff`)

**Main Page Layout:**

```
┌─────────────────────────────────────────┐
│  Staff             [+ Add Staff]        │
│  ┌─────────┐  [Search: ___________]    │
│  │Role     │                            │
│  │Status   │  Staff List                │
│  └─────────┘  ┌─────────────────────┐  │
│               │Name│Role│Dept│Status│  │
│               │Sarah│RN│Card│Active│  │
│               └─────────────────────┘  │
└─────────────────────────────────────────┘
```

**Staff Roles:**

- Receptionist
- Nurse
- Technician
- Admin
- Other

**Features:**

- Personal info management
- Role and department assignment
- Salary tracking (optional)
- Status management

### 8. Analytics (`/app/analytics`)

**Dashboard Layout:**

```
┌─────────────────────────────────────────┐
│  Analytics        [Date Range Picker]   │
│                                         │
│  Revenue Chart (Line/Bar)               │
│  ┌─────────────────────────────────┐   │
│  │        📈                        │   │
│  └─────────────────────────────────┘   │
│                                         │
│  Appointments by Status (Pie Chart)     │
│  Patients by Gender (Donut Chart)       │
│  Top Services by Revenue                │
│  Doctor Performance Metrics             │
└─────────────────────────────────────────┘
```

**Charts (using Recharts):**

- Line chart: Revenue over time
- Bar chart: Appointments per doctor
- Pie chart: Appointment status distribution
- Donut chart: Patient demographics

### 9. Settings (`/app/settings`)

**Tabbed Layout:**

```
┌─────────────────────────────────────────┐
│  Settings                               │
│  [Clinic] [Appointments] [Invoices]...  │
│                                         │
│  Clinic Information                     │
│  ┌─────────────────────────────────┐   │
│  │ Clinic Name: [____________]     │   │
│  │ Address:     [____________]     │   │
│  │ Phone:       [____________]     │   │
│  │ Email:       [____________]     │   │
│  │ Logo:        [Upload]           │   │
│  │              [Save Changes]     │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

**Tabs:**

1. **Clinic Information:**
   - Name, address, phone, email
   - Logo upload
   - Registration number
2. **Appointment Settings:**
   - Default appointment gap (minutes)
   - Working hours template
3. **Invoice Settings:**
   - Tax percentage
   - Invoice number format
   - Terms and conditions
4. **Data Management:**
   - Export data (Excel/CSV)
   - Import data
   - Backup/restore

**Export/Import:**

- Select entities (patients, doctors, appointments, etc.)
- Choose format (Excel, CSV, JSON)
- Download file
- Import with validation and preview

---

## Data Hooks Pattern

### Query Hooks (useData.js)

**Pattern:**

```javascript
export function usePatients(filters = {}) {
  const [data, setData] = useState({ data: [], count: 0, totalPages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch and listen for changes
  // Return: { data, count, totalPages, isLoading, error, refetch }
}
```

**Available Hooks:**

- `usePatients(filters)` - Paginated patients
- `useDoctors(filters)` - Paginated doctors
- `useAppointments(filters)` - Paginated appointments
- `useInvoices(filters)` - Paginated invoices
- `useServices(filters)` - Paginated services
- `useStaff(filters)` - Paginated staff
- `useTodayAppointments()` - Today's appointments (auto-refresh every 2 min)
- `usePatientStats()` - Patient statistics

### Mutation Hooks

**Pattern:**

```javascript
export const useAddPatient = () => {
  const { mutate, mutateAsync, isPending, error, isSuccess } = useMutation();
  // Automatically emits data change event
  // Return: { mutate, mutateAsync, isPending, error, isSuccess }
};
```

**Available Mutations:**

- Patients: `useAddPatient`, `useUpdatePatient`, `useDeletePatient`
- Doctors: `useAddDoctor`, `useUpdateDoctor`, `useDeleteDoctor`
- Appointments: `useAddAppointment`, `useUpdateAppointment`, `useDeleteAppointment`
- Invoices: `useAddInvoice`, `useUpdateInvoice`, `useDeleteInvoice`
- Services: `useAddService`, `useUpdateService`, `useDeleteService`
- Staff: `useAddStaff`, `useUpdateStaff`, `useDeleteStaff`

### Event System

**Cross-component synchronization:**

```javascript
// When mutation succeeds, emit event:
emitDataChange("patients"); // Triggers usePatients refetch

// Manual refetch:
const { refetchPatients, refetchAll } = useRefetch();
```

---

## Validation & Security

### Input Validation (validation.js)

**Functions:**

- `sanitizeHtml(html)` - Strip dangerous HTML
- `sanitizeText(text)` - Trim and clean text
- `sanitizeObject(obj)` - Recursively sanitize object
- `isValidEmail(email)` - Email validation
- `isValidPhone(phone)` - Pakistani phone format
- `isValidCNIC(cnic)` - Format: 12345-1234567-1
- `isStrongPassword(password)` - Min 8 chars, uppercase, lowercase, number
- `isValidMRNumber(mrNumber)` - Format: MR-YYYY-XXXX
- `isValidNumber(value, min, max)` - Numeric validation
- `isValidDate(date)` - ISO8601 validation
- `validatePatient(data)` - Full patient validation
- `validateAppointment(data)` - Full appointment validation
- `validateInvoice(data)` - Full invoice validation

### Security Best Practices

1. **Password Security:**

   - Hash with bcrypt (10 rounds)
   - Never store plain text
   - Migration script available for existing data

2. **JWT Security:**

   - 24-hour expiry
   - Signed with JWT_SECRET
   - Issuer and audience validation
   - Refresh token support (7 days)

3. **Rate Limiting:**

   - 5 login attempts per 15 minutes per email
   - 30-minute lockout after 5 failures
   - In-memory storage (use Redis for production)

4. **Input Sanitization:**

   - Sanitize all user inputs
   - DOMPurify for HTML
   - Validator for strings
   - Prevent SQL injection via Supabase client

5. **XSS Prevention:**

   - Sanitize HTML content
   - Use Tailwind for styling (no inline styles from user input)
   - Content Security Policy headers

6. **CORS:**
   - Restrict to specific origins
   - Configure in Next.js middleware

---

## Styling Guidelines

### Tailwind Configuration

**Color Palette (to be defined in tailwind.config.js):**

```javascript
colors: {
  primary: {
    DEFAULT: '#color',
    dark: '#color',
    light: '#color',
    50: '#color',
    100: '#color',
    // ... 200-900
  },
  secondary: { /* ... */ },
  accent: { /* ... */ },
  success: { /* ... */ },
  danger: { /* ... */ },
  warning: { /* ... */ },
  info: { /* ... */ },
}
```

**Typography:**

- Font: System font stack for performance
- Sizes: text-xs, text-sm, text-base, text-lg, text-xl, text-2xl, text-3xl, text-4xl
- Weights: font-normal, font-medium, font-semibold, font-bold

**Spacing:**

- Use Tailwind's spacing scale (0-96, with 4px base)
- Consistent padding/margin: p-4, p-6, gap-3, gap-4

**Shadows:**

- Cards: `shadow-sm`, `shadow-md`, `shadow-lg`
- Modals/Drawers: `shadow-xl`, `shadow-2xl`

**Borders:**

- Border radius: `rounded-lg` (8px), `rounded-xl` (12px), `rounded-2xl` (16px)
- Border width: `border` (1px), `border-2` (2px)

**Transitions:**

- All interactive elements: `transition-all duration-200`
- Modals/Drawers: `duration-300`
- Hover effects: `hover:scale-[1.02]`, `active:scale-[0.98]`

### Design Patterns

**Gradient Backgrounds:**

```jsx
className = "bg-gradient-to-br from-primary/5 via-secondary/5 to-primary/5";
```

**Card Style:**

```jsx
className =
  "bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all";
```

**Button Gradients:**

```jsx
className =
  "bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary-dark";
```

**Status Badges:**

```jsx
className =
  "inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border";
// Dynamic color based on status
```

**Form Inputs:**

```jsx
className =
  "w-full px-4 py-2.5 border border-primary/30 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all hover:border-primary shadow-sm";
```

**Section Headers:**

```jsx
<div className="flex items-center gap-3 mb-4">
  <div className="p-2 bg-primary rounded-lg shadow-sm">
    <Icon className="w-5 h-5 text-white" />
  </div>
  <h3 className="font-bold text-slate-800">Section Title</h3>
</div>
```

---

## Error Handling

### Client-Side

1. **ErrorBoundary:** Wraps app to catch React errors
2. **Toast Notifications:** User-friendly error messages
3. **Form Validation:** Inline validation with error messages
4. **Loading States:** Skeleton loaders and spinners
5. **Empty States:** "No data" messages with helpful CTAs

### Server-Side

1. **Try-Catch:** All async operations wrapped
2. **Logger:** Structured logging with levels (error, warn, info, debug)
3. **HTTP Status Codes:** Proper codes (400, 401, 404, 500)
4. **Error Response Format:**

```javascript
{
  success: false,
  error: "Human-readable message",
  code: "ERROR_CODE", // Optional
  details: {} // Optional debug info
}
```

---

## Performance Optimizations

### React Performance

1. **useMemo:** Memoize expensive calculations
2. **useCallback:** Memoize event handlers
3. **React.memo:** Memoize components
4. **Lazy Loading:** Code splitting with `dynamic()` import
5. **Virtualization:** For long lists (optional)

### Database Performance

1. **Pagination:** All lists use server-side pagination
2. **Indexes:** Create indexes on frequently queried fields
3. **Selective Queries:** Only fetch needed columns
4. **Caching:** Client-side caching with hooks

### Asset Optimization

1. **Images:** Next.js Image component for optimization
2. **Fonts:** Subset fonts, preload critical fonts
3. **Icons:** Lucide React (tree-shakeable)
4. **CSS:** Tailwind purges unused styles

---

## Accessibility (a11y)

### ARIA Labels

- All buttons: `aria-label` or visible text
- Form inputs: Associated `<label>` elements
- Modals: `role="dialog"`, `aria-modal="true"`
- Navigation: `role="navigation"`

### Keyboard Navigation

- All interactive elements: Focusable and operable via keyboard
- Modal/Drawer: Escape key to close
- Forms: Tab order logical, Enter to submit
- Dropdown: Arrow keys for selection

### Focus Management

- Focus trap in modals/drawers
- Visible focus indicators: `focus:ring-2`
- Return focus after modal closes

### Color Contrast

- WCAG AA compliance minimum
- Test with contrast checker
- Don't rely solely on color for information

### Screen Reader Support

- Semantic HTML (`<nav>`, `<main>`, `<aside>`)
- Alt text for images
- Live regions for dynamic content (`aria-live`)

---

## Testing Strategy (Recommended)

### Unit Tests

- Utility functions (validation, formatting)
- Custom hooks
- Pure components

### Integration Tests

- Form submissions
- Data fetching hooks
- Authentication flow

### E2E Tests

- Critical user journeys:
  - Login
  - Add patient
  - Schedule appointment
  - Create invoice
  - Generate report

**Tools:**

- Jest for unit tests
- React Testing Library for component tests
- Playwright or Cypress for E2E

---

## Deployment

### Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Authentication
JWT_SECRET=your_secret_key_min_32_chars

# App
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### Build & Deploy

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Start production server
npm start

# Or deploy to Vercel/Netlify (auto-detects Next.js)
```

### Database Setup

1. Create Supabase project
2. Run SQL schema from `schema.sql`
3. Configure Row Level Security (RLS) policies
4. Create storage buckets: `logo`
5. Set bucket policies (public read for logos)

### Post-Deployment

1. Create admin user via SQL
2. Upload clinic logo via settings
3. Configure clinic information
4. Set appointment gap and other settings
5. Test all features

---

## Best Practices Summary

### Code Organization

- Feature-based folder structure
- Shared components in `/src/shared`
- Custom hooks in `/hooks`
- Utilities in `/lib` and `/src/shared/utils`

### Component Design

- Single Responsibility Principle
- Composition over inheritance
- Props documentation with comments
- Default prop values

### State Management

- Local state for UI
- Context for global state (auth, settings)
- Custom hooks for data fetching
- Event system for cross-component sync

### API Design

- RESTful endpoints where applicable
- Consistent response format
- Proper HTTP status codes
- Input validation on server

### Security

- Never trust client input
- Sanitize all data
- Hash passwords with bcrypt
- Use JWT for sessions
- Rate limit sensitive endpoints
- HTTPS only in production

### Performance

- Lazy load routes
- Paginate long lists
- Debounce search inputs
- Optimize images
- Minimize bundle size

### User Experience

- Loading states for async operations
- Error messages are helpful
- Success feedback (toasts)
- Keyboard accessible
- Responsive design
- Consistent UI patterns

---

## Development Workflow

### Getting Started

1. Clone repository
2. Install dependencies: `npm install`
3. Set up environment variables (`.env.local`)
4. Run database migrations
5. Start dev server: `npm run dev`
6. Open http://localhost:3000

### Development Commands

```bash
npm run dev          # Start Next.js dev server
npm run build        # Build for production
npm start            # Start production server
npm run electron     # Start Electron (if using desktop)
npm run desktop:dev  # Concurrent Next.js + Electron dev
```

### Code Quality

- Use ESLint for linting
- Use Prettier for formatting
- Write meaningful commit messages
- Review before merge

### Feature Development

1. Create feature branch
2. Implement feature with tests
3. Test locally
4. Submit PR with description
5. Code review
6. Merge to main

---

## Troubleshooting Common Issues

### Database Connection

- Verify Supabase URL and keys
- Check network connectivity
- Ensure RLS policies allow access

### Authentication

- Clear localStorage and cookies
- Verify JWT_SECRET is set
- Check token expiry
- Review rate limiting

### File Upload

- Verify storage bucket exists
- Check bucket policies
- Ensure file size within limits
- Validate file types

### Performance

- Enable React DevTools Profiler
- Check network waterfall
- Review database query performance
- Optimize images

### Build Errors

- Clear `.next` folder
- Delete `node_modules`, reinstall
- Check for syntax errors
- Verify all dependencies installed

---

## Future Enhancements (Optional)

### Features

- Prescription management
- Lab results tracking
- Pharmacy integration
- SMS/Email notifications
- Online appointment booking (patient portal)
- Video consultations
- Medical records (EMR/EHR)
- Inventory management
- HR/Payroll module

### Technical

- Real-time updates with Supabase subscriptions
- Offline support with service workers
- Mobile app (React Native)
- Multi-clinic/multi-tenant support
- Advanced reporting with custom queries
- Audit logs
- Two-factor authentication
- Role-based access control (granular permissions)

---

## Conclusion

This specification provides a complete blueprint for building a modern, production-ready clinical management system. The AI web builder should follow these guidelines to ensure consistency, security, and maintainability.

**Key Principles:**

- User-centric design
- Security first
- Performance optimized
- Accessible to all
- Scalable architecture
- Maintainable codebase

**Remember:**

- Always validate user input
- Never expose sensitive data
- Keep components small and focused
- Write self-documenting code
- Test critical paths
- Monitor production errors

**For Support:**

- Review inline code comments
- Check component prop documentation
- Refer to Supabase docs for database queries
- Consult Next.js docs for routing and API routes
- Follow Tailwind CSS documentation for styling

---

_Document Version: 1.0_  
_Last Updated: November 21, 2025_  
_Framework: Next.js 16 with React 19_  
_Target: AI Web Builder Implementation_
