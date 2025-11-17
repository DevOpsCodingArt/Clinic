# Supabase Logo Bucket Setup Checklist

## ✅ What You Need to Do

### Step 1: Make Bucket Public (REQUIRED)

1. Go to **Supabase Dashboard**: https://supabase.com/dashboard
2. Select your project
3. Navigate to **Storage** → **logo** bucket
4. Click the **Settings** (gear icon) for the bucket
5. Toggle **"Public bucket"** to **ON**
6. Click **Save**

This allows anyone to VIEW the logos (but not upload/delete without auth).

---

### Step 2: RLS Policies (OPTIONAL - Not Required)

You have two choices:

#### Choice A: Keep Current Setup ✅ **RECOMMENDED**
- **Do nothing!** Your API route already handles uploads securely
- No SQL policies needed
- Service role key bypasses RLS

#### Choice B: Add RLS Policies (If you want direct browser uploads)
- Run the SQL in `supabase-logo-bucket-policies.sql`
- Enables direct uploads from browser
- Less secure, more complex

---

## 🧪 Test Your Setup

### 1. Check if bucket is public:
- Upload a logo in Settings
- Copy the logo URL from console
- Open URL in **incognito/private browser**
- If image loads → ✅ Bucket is public
- If you get 403/404 → ❌ Bucket is not public

### 2. Check if upload works:
```
Settings → Clinic Profile → Upload Logo → Save
```

Expected console output:
```
[Logo Upload] Starting upload: {...}
[Logo Upload] Upload successful: { success: true, publicUrl: "..." }
```

---

## 🔒 Security Summary

### Current Setup (API Route):
- ✅ Upload: Server-side only (secure)
- ✅ View: Public (anyone can see logos)
- ✅ Delete: Server-side only (secure)
- ✅ No RLS policies needed

### With RLS Policies:
- ⚠️ Upload: Client-side (less secure)
- ✅ View: Public
- ⚠️ Delete: Client-side (less secure)
- ⚠️ Requires careful policy management

---

## 📝 Summary

**Just make the bucket public, that's all you need!**

Your uploads already work through the secure API route.
