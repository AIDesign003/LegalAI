# Authentication Setup Guide

## Current Status

The authentication system is fully implemented with:
- Email/Password signup
- Email/Password login
- Automatic user profile creation
- Company profile setup flow
- Protected routes

## Testing Authentication

### Sign Up (Create New Account)

1. Click "Sign Up" tab
2. Enter email: `test@example.com`
3. Enter password: minimum 6 characters
4. Click "Create Account"

**Important**: Check your Supabase project settings for email confirmation:
- Go to: Authentication → Settings → Email Auth
- If "Enable email confirmations" is ON: Users will receive a confirmation email
- If "Enable email confirmations" is OFF: Users can sign in immediately after signup

### Sign In (Existing Account)

1. Click "Sign In" tab
2. Enter your registered email and password
3. Click "Sign In"

## Common Issues & Solutions

### Issue: "Please check your email to confirm your account"

**Solution**: This means email confirmation is required in your Supabase project.

To disable email confirmation (for development):
1. Go to Supabase Dashboard
2. Authentication → Providers → Email
3. Toggle OFF "Enable email confirmations"
4. Save changes

### Issue: "User already registered"

**Solution**: This email is already in use. Either:
- Sign in with existing credentials
- Use a different email for testing

### Issue: "Invalid login credentials"

**Solution**:
- Check email and password are correct
- If you just signed up, wait for email confirmation if enabled
- Try resetting password

## Database Triggers

The following trigger automatically creates a user profile when a new user signs up:

```sql
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
```

This ensures every new user gets:
- A user profile with free tier subscription
- Monthly contract limit (3 for free tier)
- Proper timestamps

## How It Works

1. **User signs up** → Supabase creates auth.users record
2. **Trigger fires** → handle_new_user() creates user_profiles record
3. **User signs in** → Session is established
4. **AuthContext loads** → Fetches user profile and company data
5. **No company?** → Shows CompanySetup page
6. **Has company?** → Shows Dashboard

## Next Steps After Auth Works

Once you can successfully sign up and sign in:

1. You'll see the **Company Setup** page
2. Fill in your company details
3. Click "Continue to Dashboard"
4. You'll see the main **Dashboard** with:
   - Create New Contract button
   - Empty contract list (initially)
   - Usage indicator (for free tier)

## Testing Complete Flow

```
1. Sign Up → test@example.com / password123
2. (Confirm email if required)
3. Sign In → test@example.com / password123
4. Setup Company → Fill company details
5. Dashboard → Create your first contract
6. Select Template → Choose "Employment Agreement"
7. Fill Form → Enter contract details
8. Generate → AI generates contract
9. Edit → Review and modify contract
10. Download → Save contract
```

## Security Notes

- All passwords are hashed by Supabase
- Row Level Security (RLS) is enabled on all tables
- Users can only access their own data
- JWT tokens are managed automatically
- Sessions expire after inactivity

## Support

If authentication still doesn't work:
1. Check browser console for errors
2. Verify Supabase URL and keys in `.env`
3. Check Supabase logs in dashboard
4. Verify migrations ran successfully
5. Test with different email addresses
