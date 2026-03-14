# LegalAI Platform

An AI-powered legal contract generation platform built for startups, SMEs, and businesses across India. Generate professionally structured contracts in minutes using AI and pre-made templates.

## Features

### Authentication & User Management
- Email/Password authentication via Supabase
- Google OAuth integration for social login
- Secure user profiles with subscription tiers
- Company profile management (CIN, GSTIN, address details)

### Contract Templates
The platform includes 10+ pre-configured contract templates:
- **Employment**: Employment Agreement, Offer Letter
- **Business**: Founders Agreement, Partnership Deed, Service Agreement, Vendor Agreement
- **Legal**: NDA (Mutual/One-way), Non-Compete Agreement
- **Freelance**: Freelancer Agreement, Consulting Agreement

### Smart Contract Generation
- Dynamic form generation based on template requirements
- AI-powered contract content generation
- Automatic clause insertion based on Indian contract law
- Jurisdiction-specific legal language

### Contract Editor
- Rich text editor for contract customization
- Real-time preview of contract formatting
- Version tracking and history
- Draft and finalized status management
- Download contracts as text files

### AI Assistant (Framework Ready)
- Explain clause functionality
- Risk analysis capabilities
- Tone modification (stricter, founder-friendly)
- Legal language enhancement

### Subscription Tiers
- **Free**: 3 contracts per month, basic templates
- **Pro**: Unlimited contracts, advanced templates, AI features
- **Enterprise**: Team collaboration, custom templates, priority support

### Professional UI/UX
- Clean navy and white color scheme
- Legal-tech focused design
- Responsive layout for all devices
- Intuitive contract creation flow
- Professional dashboard with contract management

## Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **Icons**: Lucide React
- **AI Integration**: Ready for OpenAI API integration

## Database Schema

### Tables
- `user_profiles` - User subscription and usage tracking
- `companies` - Company information for contracts
- `contract_templates` - Pre-configured contract templates
- `contracts` - User-generated contracts
- `contract_versions` - Version history tracking
- `ai_interactions` - AI usage logging

All tables implement Row Level Security (RLS) for data protection.

## Getting Started

### Prerequisites
- Node.js 18+ installed
- A Supabase account and project
- Environment variables configured

### Installation

1. **Clone and install dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**

   The `.env` file should contain:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. **Production Setup**
   ```bash
   npm run setup:production
   ```
   This will guide you through the production setup checklist.

4. **Database Setup**

   Apply the database migrations in your Supabase dashboard:
   - User profiles and authentication
   - Company management
   - Contract templates (10+ pre-seeded)
   - Contract storage and versioning
   - AI interaction tracking
   - Row Level Security (RLS) policies
   - Audit logging and monitoring
   - Performance optimization indexes

5. **Start Development Server**
   ```bash
   npm run dev
   ```

6. **Build for Production**
   ```bash
   npm run build
   ```

## 📊 **Supabase Configuration for Google OAuth**

### **1. Enable Google Provider**
1. Go to Supabase Dashboard → Authentication → Providers
2. Enable Google provider
3. Add your Google OAuth credentials:
   - Client ID from Google Cloud Console
   - Client Secret from Google Cloud Console

### **2. Configure Redirect URLs**
Add these URLs to your Google Cloud Console OAuth configuration:
- Development: `https://your-project.supabase.co/auth/v1/callback`
- Production: `https://your-domain.com/auth/v1/callback`

### **3. Site URL Configuration**
In Supabase Auth settings, add:
- Site URL: `http://localhost:5173` (development)
- Additional redirect URLs: Your production domain

## 🔧 **Google Cloud Console Setup**

### **1. Create OAuth Credentials**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Go to Credentials → Create Credentials → OAuth 2.0 Client ID
5. Configure consent screen with your app details

### **2. Configure Authorized Domains**
- Add your Supabase project domain
- Add your production domain
- Add localhost for development (if needed)

### **3. Set Redirect URIs**
- `https://your-project.supabase.co/auth/v1/callback`
- `https://your-production-domain.com/auth/v1/callback`

## 🎯 **User Journey with Google OAuth**

### **New Google User**
1. **Click "Continue with Google"**
2. **Google OAuth flow** - user authorizes app
3. **Automatic account creation** - profile created automatically
4. **Company setup** - same as email users
5. **Dashboard access** - full app functionality

### **Existing Google User**
1. **Click "Continue with Google"**
2. **Instant sign-in** - no password needed
3. **Dashboard access** - immediate access to contracts

## 🔒 **Security Features**

- **OAuth tokens** managed securely by Supabase
- **Same RLS policies** apply to OAuth users
- **Automatic profile creation** with proper defaults
- **Provider tracking** for analytics and support

## User Journey

### First-Time User

1. **Sign Up**
   - Create account with email/password
   - User profile automatically created with free tier

2. **Company Setup**
   - Enter company details (name, address, CIN, GSTIN)
   - Information used in all contracts

3. **Create First Contract**
   - Click "Create New Contract"
   - Browse template categories (Employment, Business, Legal)
   - Select a template

4. **Fill Contract Details**
   - Dynamic form based on template
   - Company details pre-filled
   - Enter party information and terms

5. **Generate & Edit**
   - AI generates structured contract
   - Edit in rich text editor
   - Use AI assistant for improvements

6. **Download & Finalize**
   - Download as text file
   - Mark as finalized when complete
   - Track in dashboard

### Returning User

1. **Dashboard View**
   - See all contracts at a glance
   - Filter by status (Draft/Finalized)
   - Quick actions (Edit, Download, Delete)

2. **Quick Contract Creation**
   - Company details pre-filled
   - Faster form completion
   - Access to contract history

## Project Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── AuthPage.tsx           # Login/Signup
│   │   └── ProtectedRoute.tsx     # Auth guard
│   ├── Dashboard/
│   │   ├── Dashboard.tsx          # Main dashboard
│   │   ├── DashboardHeader.tsx    # Top navigation
│   │   ├── ContractList.tsx       # Contract listing
│   │   └── TemplateGrid.tsx       # Template selection
│   ├── Contracts/
│   │   ├── ContractForm.tsx       # Dynamic form
│   │   └── ContractEditor.tsx     # Editor + AI
│   └── CompanySetup.tsx           # Onboarding
├── contexts/
│   └── AuthContext.tsx            # Auth state management
├── lib/
│   └── supabase.ts                # Supabase client
├── types/
│   ├── database.ts                # DB types
│   └── contract.ts                # Business types
└── App.tsx                        # Main app
```

## Key Features Detail

### Tier-Based Access Control
- Free users: 3 contracts/month, basic templates
- Pro users: Unlimited contracts, all templates
- Enterprise: Custom features
- Monthly usage tracking and limits

### Data Security
- Row Level Security on all tables
- Users can only access their own data
- Secure authentication via Supabase
- Company data isolation

### Contract Generation
The platform uses a hybrid approach:
1. Template-based structure (legal compliance)
2. Dynamic clause insertion (based on inputs)
3. AI enhancement (optional, for customization)
4. Indian law compliance (jurisdiction-specific)

### Legal Compliance
- All templates based on Indian Contract Act, 1872
- State-specific jurisdiction clauses
- Proper legal formatting and numbering
- Disclaimer about AI generation

## Subscription Model

### Free Tier
- 3 contracts per month
- Access to basic templates
- Standard contract generation
- Community support

### Pro Tier (₹999/month)
- Unlimited contracts
- All templates including advanced
- AI clause customization
- No watermark
- Priority support

### Enterprise Tier (Custom)
- Everything in Pro
- Team collaboration
- Custom templates
- Role-based access
- Dedicated support

## Security & Privacy

### Data Protection
- All contracts encrypted at rest
- RLS policies prevent unauthorized access
- Supabase handles authentication securely
- No contract data shared between users

### Compliance
- DPDP Act 2023 compliant
- Secure data storage in India region
- Clear privacy policy and terms
- User data deletion capabilities

## Future Roadmap

### Phase 2 Features
- Google OAuth integration
- PDF export with formatting
- DOCX export functionality
- E-signature integration

### Phase 3 Features
- Team collaboration
- Custom template builder
- Advanced AI features (OpenAI integration)
- Multi-language support

### Phase 4 Features
- Contract analytics
- Renewal reminders
- Mobile app
- API access

## Support & Documentation

### Documentation
- See `PRODUCT_ARCHITECTURE.md` for detailed architecture
- Database schema documented in migrations
- Component documentation in source files

### Troubleshooting

**Issue: Authentication not working**
- Check Supabase URL and keys in `.env`
- Verify Supabase project is active
- Check browser console for errors

**Issue: Templates not loading**
- Verify database migrations ran successfully
- Check RLS policies are active
- Ensure user is authenticated

**Issue: Cannot create contracts**
- Check free tier limit (3/month)
- Verify company profile is set up
- Check browser console for errors

## Contributing

This is an MVP platform. Future contributions could include:
- Additional contract templates
- AI prompt improvements
- UI/UX enhancements
- Export functionality
- Mobile responsiveness

## Legal Disclaimer

**Important**: This platform generates AI-assisted legal contracts. The contracts are for informational purposes only and do not constitute legal advice. Users should consult with qualified legal professionals before executing any contracts generated by this platform.

The platform creators are not liable for any legal issues arising from the use of generated contracts.

## License

This is a proprietary SaaS application. All rights reserved.

## Contact

For support, feature requests, or business inquiries, please contact the development team.

---

**Built with modern web technologies for the Indian legal-tech market**

Last Updated: 2026-03-03
Version: 1.0.0 (MVP)