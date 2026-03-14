# Troubleshooting Guide - "Failed to Fetch" Error

## Issue: "Failed to fetch" when signing up

This error typically occurs when the browser cannot connect to the Supabase authentication server.

## Quick Diagnosis Tool

A **Connection Test** button now appears in the top-right corner of the signup page (in development mode). Click it to see:
- ✓ Environment variables status
- ✓ Auth API connectivity
- ✓ Database connectivity
- ✓ Supabase URL

## Common Causes & Solutions

### 1. Browser Developer Mode / Extensions

**Problem**: Ad blockers or privacy extensions may block Supabase requests.

**Solution**:
- Disable ad blockers (uBlock Origin, AdBlock, etc.)
- Disable privacy extensions (Privacy Badger, Ghostery, etc.)
- Try in Incognito/Private mode
- Add Supabase domain to allowlist

### 2. Network/Firewall Issues

**Problem**: Corporate firewall, VPN, or network restrictions blocking Supabase.

**Solution**:
- Check if you're on a restricted network
- Try disabling VPN temporarily
- Test on a different network (mobile hotspot)
- Check firewall settings

### 3. CORS Configuration

**Problem**: Supabase CORS settings may not include your localhost.

**Solution**:
1. Go to Supabase Dashboard
2. Navigate to: Authentication → URL Configuration
3. Add to **Site URL**: `http://localhost:5173`
4. Add to **Redirect URLs**: `http://localhost:5173/**`
5. Save changes

### 4. Environment Variables

**Problem**: Missing or incorrect Supabase credentials.

**Solution**:
1. Check `.env` file has both:
   - `VITE_SUPABASE_URL=https://xxx.supabase.co`
   - `VITE_SUPABASE_ANON_KEY=eyJ...`
2. Restart dev server after changing `.env`
3. Verify URL is correct (no trailing slash)
4. Ensure key is the **anon/public** key, not service key

### 5. Supabase Project Status

**Problem**: Supabase project is paused or inactive.

**Solution**:
1. Check Supabase dashboard
2. Verify project is active (green status)
3. Check if project is paused (free tier inactivity)
4. Restore project if paused

## Step-by-Step Debugging

### Step 1: Use the Connection Test

1. Open the signup page
2. Look for "Connection Test" box (top-right)
3. Click "Test Connection"
4. Review the results:

**All Green (✓)**: Everything is working, issue may be temporary
**Red Auth API (✗)**: Network/CORS issue
**Red Database (✗)**: Database connectivity issue
**Red Env Vars (✗)**: Missing environment variables

### Step 2: Check Browser Console

1. Open DevTools (F12)
2. Go to Console tab
3. Look for errors during signup
4. Common errors and meanings:

```
Failed to fetch
→ Network blocked, CORS, or Supabase unavailable

TypeError: NetworkError
→ Browser can't reach Supabase server

CORS policy error
→ CORS not configured in Supabase dashboard
```

### Step 3: Check Network Tab

1. Open DevTools → Network tab
2. Try signing up
3. Look for request to: `https://xxx.supabase.co/auth/v1/signup`
4. Check status:
   - **(failed)**: Network blocked
   - **Status 200**: Success
   - **Status 400**: Bad request (check data)
   - **Status 429**: Rate limited

### Step 4: Verify Supabase Configuration

**Email Auth Enabled:**
1. Supabase Dashboard → Authentication → Providers
2. Check "Email" is enabled
3. Note if "Enable email confirmations" is ON/OFF

**API Settings:**
1. Settings → API
2. Verify URL matches `.env`
3. Check anon key matches `.env`

## Manual Test

You can test Supabase connection manually:

1. Open browser console on signup page
2. Run:
```javascript
await supabase.auth.signUp({
  email: 'test@example.com',
  password: 'test123'
})
```
3. Check response for errors

## Supabase-Specific Issues

### Email Confirmation Required

If you see: "Please check your email to confirm your account"

**This is not an error!** It means:
- Signup succeeded
- Email confirmation is enabled
- Check your inbox for confirmation email

**To disable** (for development):
1. Supabase Dashboard → Authentication → Providers → Email
2. Toggle OFF "Enable email confirmations"
3. Save changes

### Rate Limiting

If you see: "Too many requests"

**Solution**:
- Wait 60 seconds
- You've exceeded signup attempts
- Clear browser cache
- Try with different email

## Environment-Specific Issues

### Development (localhost)

**Issue**: localhost not allowed in Supabase

**Fix**:
- Add `http://localhost:5173` to Site URL
- Add `http://localhost:5173/**` to Redirect URLs

### Production

**Issue**: Production domain not configured

**Fix**:
- Add your domain to Supabase Site URL
- Add domain to Redirect URLs
- Update `.env` for production

## Still Not Working?

### Try These:

1. **Clear everything and restart:**
   ```bash
   # Clear browser cache
   # Close all tabs
   npm run build
   # Restart browser
   ```

2. **Test with curl:**
   ```bash
   curl -X POST 'https://YOUR_PROJECT.supabase.co/auth/v1/signup' \
     -H "apikey: YOUR_ANON_KEY" \
     -H "Content-Type: application/json" \
     -d '{"email":"test@test.com","password":"test123"}'
   ```

3. **Check Supabase Status:**
   - Visit: https://status.supabase.com
   - Check for ongoing incidents

4. **Create New Test Project:**
   - Create fresh Supabase project
   - Update `.env` with new credentials
   - Test if issue persists

## Error Messages Explained

| Error | Meaning | Solution |
|-------|---------|----------|
| Failed to fetch | Cannot reach server | Check network, CORS, extensions |
| NetworkError | Browser blocked request | Disable extensions, check firewall |
| Invalid API key | Wrong credentials | Verify `.env` anon key |
| User already registered | Email exists | Use different email or login |
| Email not confirmed | Waiting for confirmation | Check email or disable confirmation |

## Getting Help

If none of these solutions work:

1. Take screenshot of Connection Test results
2. Copy browser console errors
3. Note your setup (browser, OS, network)
4. Check if same error occurs on different:
   - Browser
   - Network
   - Device

## Quick Checklist

- [ ] Connection Test shows all green checkmarks
- [ ] Browser extensions disabled
- [ ] Not on restricted network/VPN
- [ ] `.env` file has correct Supabase URL and key
- [ ] Dev server restarted after `.env` changes
- [ ] Supabase project is active (not paused)
- [ ] Email provider enabled in Supabase
- [ ] Site URL includes localhost in Supabase settings
- [ ] Browser console shows no CORS errors
- [ ] Network tab shows auth requests reaching server

---

**Most Common Fix**: Disable browser extensions (especially ad blockers) and try in Incognito mode.
