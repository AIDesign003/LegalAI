#!/usr/bin/env node

/**
 * Production Setup Script
 * 
 * This script helps set up the production environment for LegalAI platform
 * Run with: node scripts/production-setup.js
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 LegalAI Production Setup');
console.log('============================\n');

// Check if .env file exists
const envPath = path.join(process.cwd(), '.env');
const envExists = fs.existsSync(envPath);

if (!envExists) {
  console.log('❌ .env file not found!');
  console.log('\n📝 Please create a .env file with the following variables:');
  console.log(`
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Optional for production
VITE_OPENAI_API_KEY=your-openai-key
VITE_STRIPE_PUBLISHABLE_KEY=your-stripe-key
VITE_ENVIRONMENT=production
  `);
  process.exit(1);
}

// Read and validate .env file
const envContent = fs.readFileSync(envPath, 'utf8');
const requiredVars = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'];
const missingVars = [];

requiredVars.forEach(varName => {
  if (!envContent.includes(varName)) {
    missingVars.push(varName);
  }
});

if (missingVars.length > 0) {
  console.log('❌ Missing required environment variables:');
  missingVars.forEach(varName => {
    console.log(`   - ${varName}`);
  });
  process.exit(1);
}

console.log('✅ Environment variables configured');

// Check Supabase configuration
console.log('\n🔧 Supabase Configuration Checklist:');
console.log('=====================================');

const supabaseChecklist = [
  '□ Project created in Supabase dashboard',
  '□ Database migrations applied',
  '□ Row Level Security (RLS) enabled',
  '□ API keys configured in .env',
  '□ Site URL configured in Auth settings',
  '□ Email templates configured (optional)',
  '□ Database backups enabled'
];

supabaseChecklist.forEach(item => {
  console.log(item);
});

console.log('\n📋 Production Deployment Checklist:');
console.log('===================================');

const deploymentChecklist = [
  '□ Domain name registered',
  '□ SSL certificate configured',
  '□ CDN setup (optional)',
  '□ Environment variables set in hosting platform',
  '□ Build and deployment pipeline configured',
  '□ Error monitoring setup (Sentry, etc.)',
  '□ Analytics configured (Google Analytics, etc.)',
  '□ Performance monitoring setup'
];

deploymentChecklist.forEach(item => {
  console.log(item);
});

console.log('\n🔒 Security Checklist:');
console.log('======================');

const securityChecklist = [
  '□ API keys secured and not exposed in client code',
  '□ CORS properly configured in Supabase',
  '□ Rate limiting enabled',
  '□ Input validation implemented',
  '□ SQL injection protection verified',
  '□ XSS protection implemented',
  '□ HTTPS enforced',
  '□ Security headers configured'
];

securityChecklist.forEach(item => {
  console.log(item);
});

console.log('\n📊 Monitoring Setup:');
console.log('====================');

const monitoringChecklist = [
  '□ Database performance monitoring',
  '□ Application error tracking',
  '□ User analytics',
  '□ Business metrics tracking',
  '□ Uptime monitoring',
  '□ Log aggregation',
  '□ Alert notifications configured'
];

monitoringChecklist.forEach(item => {
  console.log(item);
});

console.log('\n🎯 Next Steps:');
console.log('==============');
console.log('1. Apply database migrations: Run migrations in Supabase dashboard');
console.log('2. Configure authentication: Set up email templates and providers');
console.log('3. Test RLS policies: Verify data access controls');
console.log('4. Set up monitoring: Configure error tracking and analytics');
console.log('5. Deploy to production: Use your preferred hosting platform');
console.log('6. Test production deployment: Verify all features work correctly');

console.log('\n📚 Useful Commands:');
console.log('==================');
console.log('npm run build          # Build for production');
console.log('npm run preview        # Preview production build');
console.log('npm run typecheck      # Check TypeScript types');
console.log('npm run lint           # Lint code');

console.log('\n✨ Production setup guide completed!');
console.log('   Follow the checklists above to ensure a secure, reliable deployment.');