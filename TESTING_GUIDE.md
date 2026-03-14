# LegalAI Platform - Testing Guide

## Quick Start Testing

### Step 1: Test Authentication

1. **Open the application**
   - The auth page should load automatically
   - You'll see "LegalAI" with Sign In/Sign Up tabs

2. **Create a test account**
   - Click "Sign Up" tab
   - Email: `test@example.com` (or any email)
   - Password: `password123` (minimum 6 characters)
   - Click "Create Account"

3. **What happens next:**

   **If email confirmation is DISABLED (recommended for testing):**
   - You'll see a success message
   - Switch to "Sign In" tab
   - Enter same credentials
   - You should be logged in immediately

   **If email confirmation is ENABLED:**
   - You'll get an error: "Please check your email to confirm your account"
   - Check your email for confirmation link
   - Click the link to confirm
   - Return and sign in

### Step 2: Company Setup

After successful login, you should see:
- "Set Up Your Company Profile" page
- Fill in the form:
  - Company Name: `Test Company Pvt Ltd`
  - CIN: Leave empty or add `U12345KA2020PTC123456`
  - GSTIN: Leave empty or add `29AABCT1234Q1Z5`
  - Address: `123 Test Street`
  - City: `Mumbai`
  - State: `Maharashtra`
  - Pincode: `400001`
- Click "Continue to Dashboard"

### Step 3: Dashboard

You should now see:
- LegalAI header with your company name
- "Free" badge showing "0/3" contracts
- "Create New Contract" button
- Empty contract list

### Step 4: Create Your First Contract

1. Click "Create New Contract"
2. You'll see a grid of templates
3. Categories: All, Employment, Business, Legal
4. Click on "Employment Agreement"

### Step 5: Fill Contract Form

1. Fill in the form:
   - Contract Title: Leave empty or enter custom title
   - Employee Name: `John Doe`
   - Employee Address: `456 Worker Lane, Mumbai`
   - Position: `Software Engineer`
   - Department: `Engineering`
   - Start Date: Select today's date
   - Annual Salary: `1200000` (₹12 lakhs)
   - Notice Period: `30` days
   - Probation Period: `3` months
   - Work Location: `Mumbai Office`
   - Working Hours: `40` hours/week

2. Click "Generate Contract"

### Step 6: Contract Editor

You should see:
- Contract editor with the generated content
- AI Assistant panel (optional)
- Save, Download, and Finalize buttons
- Contract preview at the bottom

**Actions to test:**
- Edit the contract text directly
- Click "Save" to save changes
- Click "Download" to download as text file
- Click "Finalize" to mark as final
- Click "AI Assistant" to toggle AI panel

### Step 7: Return to Dashboard

1. Click "Back" to return to dashboard
2. You should see your contract in the list
3. Contract shows:
   - Title
   - Template type
   - Status (Draft or Finalized)
   - Last updated time
   - Edit, Download, Delete buttons

### Step 8: Test Tier Limits (Free Tier)

1. Create 2 more contracts (total of 3)
2. Try to create a 4th contract
3. You should see: "You have reached your monthly contract limit"
4. The usage indicator should show "3/3"

## Testing Different Templates

### NDA Template
- NDA Type: Mutual or One-Way
- Other Party Name
- Purpose of Disclosure
- Duration in years

### Freelancer Agreement
- Freelancer details
- Scope of work
- Payment schedule
- Deliverables

### Offer Letter
- Candidate information
- Position details
- CTC breakdown
- Joining date

## Troubleshooting

### Authentication Not Working

**Check the debug panel** (bottom right corner in development):
- Session: Should show ✓ after login
- User ID: Should show user ID
- Email: Should show your email
- Supabase: Should show ✓

**If Session shows ✗:**
1. Open browser console (F12)
2. Look for error messages
3. Check Network tab for failed requests
4. Common issues:
   - Wrong Supabase URL/Key
   - Email confirmation required
   - Network issues

### Company Setup Not Showing

**This means:**
- Company already exists for your account
- OR there's an error loading company data

**Fix:**
1. Check browser console
2. Try signing out and back in
3. Check if company was created in previous session

### Templates Not Loading

1. Check browser console for errors
2. Verify database migrations ran
3. Check Supabase dashboard → Database → Tables
4. Ensure `contract_templates` table has data

### Contract Generation Fails

1. Check all required form fields are filled
2. Verify you haven't reached tier limit
3. Check browser console for errors
4. Ensure company profile is set up

## Expected Behavior Summary

| Action | Free Tier | Pro Tier |
|--------|-----------|----------|
| Contracts/month | 3 | Unlimited |
| Basic templates | ✓ | ✓ |
| Advanced templates | ✗ | ✓ |
| AI features | Limited | Full access |
| Download | ✓ | ✓ |
| Version history | Basic | Full |

## Test User Credentials

For testing, you can create multiple accounts:
- `test1@example.com` / `password123`
- `test2@example.com` / `password123`
- `founder@startup.com` / `password123`

Each account will have:
- Separate company profile
- Separate contracts
- Own usage limits

## Browser Console Tips

Useful console commands for debugging:

```javascript
// Check current session
supabase.auth.getSession()

// Check current user
supabase.auth.getUser()

// List contracts
supabase.from('contracts').select('*')

// Check user profile
supabase.from('user_profiles').select('*')
```

## Development vs Production

**Development Mode:**
- Debug panel visible (bottom right)
- Console logs enabled
- Better error messages

**Production Mode:**
- Debug panel hidden
- Optimized bundle
- Minimal logging

## Next Steps After Testing

Once basic flow works:
1. Test all 10+ contract templates
2. Try editing and saving contracts
3. Test download functionality
4. Create multiple contracts
5. Test delete functionality
6. Try different company profiles (sign up new account)

## Known Limitations (MVP)

- No actual AI integration yet (uses template generation)
- PDF export not yet implemented
- DOCX export not yet implemented
- Google OAuth not yet implemented
- Team collaboration not available
- Custom templates not available

## Support

If something doesn't work:
1. Check this guide first
2. Check browser console
3. Check Supabase logs
4. Verify environment variables
5. Check AUTH_SETUP.md for auth-specific issues
