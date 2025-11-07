# Clinical Management System - Complete Setup Guide

## Quick Start

This is a modern, production-ready Clinical Management System built with Next.js 16, Tailwind CSS 4, Supabase, and Recharts.

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)
- Git (optional)

## Installation Steps

### Step 1: Dependencies are Already Installed
Your dependencies are already installed. If you need to reinstall:

```bash
npm install
```

### Step 2: Set Up Supabase Database

Your `.env.local` is already configured with:
```
NEXT_PUBLIC_SUPABASE_URL=https://oyzxuylvajkpsfhroqyl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

Now set up the database:

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Open your project: **oyzxuylvajkpsfhroqyl**
3. Click on **SQL Editor** in the left sidebar
4. Create a new query
5. Copy the entire content of `schema.sql` and paste it
6. Click **Run** to create all tables
7. Create another new query
8. Copy the entire content of `seed.sql` and paste it
9. Click **Run** to populate sample data

### Step 3: Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) - you'll be redirected to the dashboard!

## Application Structure

### Modules Included

1. **Dashboard** (`/dashboard`)
   - Statistics overview
   - Today's appointments
   - Quick actions

2. **Patients** (`/patients`)
   - All patients list with search/filter
   - Add new patient form
   - Form designer for customization

3. **Doctors** (`/doctors`)
   - Doctor profiles with cards
   - Add new doctor
   - Specialization filtering

4. **Appointments** (`/appointments`)
   - Schedule and manage appointments
   - Date and status filters
   - Patient-doctor assignment

5. **Staff** (`/staff`)
   - Staff member management
   - Role-based organization
   - Salary tracking

6. **Services** (`/services`)
   - Service catalog with beautiful cards
   - Service type filtering
   - Fee management

7. **Invoices** (`/invoices`)
   - Invoice generation
   - Payment tracking
   - Status management

8. **Analytics** (`/analytics`)
   - Revenue charts
   - Patient growth
   - Service performance
   - Top patients and services

9. **Settings** (`/settings`)
   - User profile
   - Clinic information
   - Notifications
   - Business hours
   - Billing settings
   - Security
   - Backup & data

## Database Tables

The system uses 8 main tables:
- `patients` - Patient records
- `doctors` - Doctor profiles
- `staff` - Staff members
- `services` - Medical services
- `appointments` - Appointment scheduling
- `invoices` - Invoice headers
- `invoice_items` - Invoice line items
- `form_configurations` - Dynamic forms
- `settings` - Application settings

## Key Features

### Modern UI/UX
- Responsive design for all devices
- Beautiful gradient cards
- Smooth animations
- Loading states
- Empty states
- Toast notifications
- Modal dialogs

### Performance
- Optimized database queries
- Client-side caching
- Lazy loading
- Efficient state management

### Color Palette
- Primary (Indigo): #6366f1
- Success (Green): #10b981
- Danger (Red): #ef4444
- Warning (Yellow): #f59e0b
- Info (Blue): #3b82f6

### Icons
Using Lucide React - 1000+ beautiful icons

### Charts
Using Recharts - Area, Bar, Line, and Pie charts

## Sample Data

The seed file includes:
- 5 Patients
- 20 Doctors
- 3 Appointments
- 1 Invoice
- 10 Services
- Form configurations
- Settings data

## Troubleshooting

### Database Connection Issues
- Verify your Supabase URL and Key in `.env.local`
- Check if tables are created in Supabase SQL Editor
- Ensure Row Level Security (RLS) is disabled for testing

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

### Module Not Found Errors
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## Production Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Add environment variables
5. Deploy

### Deploy to Netlify
1. Build the project: `npm run build`
2. Deploy the `.next` folder
3. Add environment variables in Netlify dashboard

## API Helper Functions

All database operations use the centralized `db` helper:

```javascript
import { db } from '@/lib/supabase'

// Get all patients
const patients = await db.patients.getAll()

// Get patient stats
const stats = await db.patients.getStats()

// Create new doctor
const doctor = await db.doctors.create({
  name: 'Dr. John',
  email: 'john@clinic.com',
  ...
})

// Get today's appointments
const appointments = await db.appointments.getToday()
```

## Customization

### Change Colors
Edit `app/globals.css` to modify the color palette

### Add New Fields
1. Update database schema
2. Modify forms in respective pages
3. Update Supabase helper functions

### Add New Module
1. Create folder in `app/`
2. Add `layout.js` with DashboardLayout
3. Create `page.js` with your content
4. Add to sidebar in `components/Sidebar.js`

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the code comments
3. Check Supabase dashboard for errors

## Security Notes

- For production, enable Row Level Security (RLS) in Supabase
- Add authentication (Supabase Auth)
- Implement role-based access control
- Use environment variables for sensitive data
- Enable HTTPS

## Next Steps

1. ✅ Set up database with `schema.sql` and `seed.sql`
2. ✅ Run `npm run dev`
3. ✅ Explore the dashboard
4. Add your own data
5. Customize as needed
6. Deploy to production

## Technologies Used

- **Next.js 16** - React framework
- **React 19** - UI library
- **Tailwind CSS 4** - Styling
- **Supabase** - Backend & Database
- **Lucide React** - Icons
- **Recharts** - Charts
- **date-fns** - Date formatting

---

**Ready to go!** Your Clinical Management System is fully set up and functional. 🎉
