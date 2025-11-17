# 🎨 Logo Upload Setup Guide

## ✅ What Was Fixed

### 1. **Row Level Security (RLS) Issue**
**Problem:** `StorageApiError: new row violates row-level security policy`

**Solution:** Created an API route that uses the **service role key** to bypass RLS policies.

### 2. **Authentication Mismatch**
**Problem:** Your app uses custom authentication (users table), but Supabase Storage expects Supabase Auth.

**Solution:** Upload via `/api/storage/upload` API route that uses admin privileges.

---

## 📋 Setup Checklist

### Step 1: Configure Supabase Storage Bucket

1. Go to **Supabase Dashboard** → **Storage**
2. Create or verify bucket named `logo` exists
3. Make bucket **PUBLIC** (Settings → Public bucket: ON)

### Step 2: Add Storage Policies (Optional but Recommended)

Run this SQL in Supabase SQL Editor:

```sql
-- File: supabase-logo-bucket-policies.sql (already created in your project)
-- Copy and paste the contents into Supabase SQL Editor
```

Or manually add these policies in Dashboard:

**Policy 1: Public Read**
- Operation: SELECT
- Policy: `bucket_id = 'logo'`

**Policy 2: Service Role Upload**
- Operation: INSERT
- Policy: `bucket_id = 'logo'`

### Step 3: Verify Environment Variables

Check `.env.local` has:
```
NEXT_PUBLIC_SUPABASE_URL=https://oyzxuylvajkpsfhroqyl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...  ✅ Already configured
```

### Step 4: Restart Development Server

```bash
# Stop the current server (Ctrl+C)
# Restart
npm run dev
```

---

## 🚀 How It Works Now

### Upload Flow:

```
User selects logo
    ↓
[Settings Page]
    ↓
POST /api/storage/upload (with FormData)
    ↓
[API Route] Uses SUPABASE_SERVICE_ROLE_KEY
    ↓
Uploads to Supabase Storage (bypasses RLS)
    ↓
Returns public URL
    ↓
Saves URL to settings table
    ↓
ClinicSettingsContext reloads
    ↓
Logo appears everywhere:
  - Sidebar
  - Login page
  - Favicon
  - Invoice modal
  - Invoice PDF
```

---

## 📁 Files Modified/Created

1. **Created:** `/app/api/storage/upload/route.js`
   - Server-side API route for uploads
   - Uses service role key (bypasses RLS)

2. **Modified:** `/app/settings/page.js`
   - Updated `handleLogoUpload()` to use API route
   - Added auto-reload of clinic settings context

3. **Modified:** `/src/features/invoices/components/ViewInvoiceModal.js`
   - Added PDF generation with logo
   - Added "Download PDF" button

4. **Created:** `supabase-logo-bucket-policies.sql`
   - SQL script for RLS policies (optional)

5. **Created:** `LOGO_UPLOAD_SETUP.md`
   - This setup guide

---

## 🧪 Testing

1. **Upload Logo:**
   ```
   Settings → Clinic Profile → Upload Logo → Select image → Save Clinic Profile
   ```

2. **Verify Logo Shows:**
   - ✅ Browser tab (favicon)
   - ✅ Sidebar (top left)
   - ✅ Login page (center)
   - ✅ Invoice modal (header with clinic info)
   - ✅ Invoice PDF (header)

3. **Test PDF Export:**
   ```
   Invoices → View any invoice → Download PDF
   ```

---

## 🐛 Troubleshooting

### Logo Upload Fails
**Check:**
- Development server is restarted
- `SUPABASE_SERVICE_ROLE_KEY` is in `.env.local`
- `logo` bucket exists in Supabase Dashboard
- Bucket is set to PUBLIC

### Logo Doesn't Show in PDF
**Possible Causes:**
- CORS issue (image from different domain)
- Image not fully loaded before PDF generation
- **Fallback:** PDF will continue without logo

### Logo Doesn't Update Immediately
**Solution:**
- Click "Save Clinic Profile" after upload
- Refresh the page if needed
- Context now auto-reloads, but browser cache may delay

---

## 🔒 Security Notes

1. **Service Role Key:** Only used server-side in API routes (never exposed to client)
2. **Public Bucket:** Logo bucket is public (anyone can view logos)
3. **Upload Access:** Only through authenticated sessions via API route
4. **Fallback:** If upload fails, saves base64 to database (less efficient, but works)

---

## 📚 Additional Resources

- [Supabase Storage Docs](https://supabase.com/docs/guides/storage)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [jsPDF Documentation](https://github.com/parallax/jsPDF)

---

**Status:** ✅ Ready to Test!

Upload a logo and check all locations where it should appear.
