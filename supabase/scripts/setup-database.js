#!/usr/bin/env node

/**
 * Database Setup Script
 * Runs all migrations in the correct order
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

console.log(`${colors.blue}🚀 Setting up Supabase Database${colors.reset}\n`);

// Check if Supabase CLI is installed
try {
  execSync('supabase --version', { stdio: 'ignore' });
} catch (error) {
  console.error(`${colors.red}❌ Supabase CLI is not installed${colors.reset}`);
  console.log('\nPlease install Supabase CLI:');
  console.log('npm install -g supabase');
  process.exit(1);
}

// Get migration files
const migrationsDir = path.join(__dirname, '..', 'migrations');
const migrations = fs.readdirSync(migrationsDir)
  .filter(file => file.endsWith('.sql'))
  .sort();

console.log(`Found ${migrations.length} migration files:\n`);
migrations.forEach(file => {
  console.log(`  - ${file}`);
});

console.log(`\n${colors.blue}Running migrations...${colors.reset}\n`);

// Run migrations
let hasErrors = false;

migrations.forEach((migration, index) => {
  console.log(`${colors.blue}[${index + 1}/${migrations.length}] Running ${migration}...${colors.reset}`);
  
  try {
    const migrationPath = path.join(migrationsDir, migration);
    execSync(`supabase db push --file ${migrationPath}`, { 
      stdio: 'inherit',
      cwd: path.join(__dirname, '..')
    });
    console.log(`${colors.green}✓ ${migration} completed${colors.reset}\n`);
  } catch (error) {
    console.error(`${colors.red}✗ ${migration} failed${colors.reset}\n`);
    hasErrors = true;
  }
});

// Run additional SQL files
const additionalFiles = [
  '001_initial_schema.sql',
  '002_premium_features_schema.sql'
];

console.log(`\n${colors.blue}Running additional schema files...${colors.reset}\n`);

additionalFiles.forEach(file => {
  const filePath = path.join(__dirname, '..', file);
  if (fs.existsSync(filePath)) {
    console.log(`${colors.blue}Running ${file}...${colors.reset}`);
    try {
      execSync(`supabase db push --file ${filePath}`, { 
        stdio: 'inherit',
        cwd: path.join(__dirname, '..')
      });
      console.log(`${colors.green}✓ ${file} completed${colors.reset}\n`);
    } catch (error) {
      console.error(`${colors.red}✗ ${file} failed${colors.reset}\n`);
      hasErrors = true;
    }
  }
});

// Summary
console.log(`\n${colors.blue}Setup Summary:${colors.reset}`);
if (hasErrors) {
  console.log(`${colors.red}❌ Database setup completed with errors${colors.reset}`);
  console.log(`${colors.red}   Please check the error messages above${colors.reset}`);
  process.exit(1);
} else {
  console.log(`${colors.green}✅ Database setup completed successfully${colors.reset}`);
  
  console.log(`\n${colors.blue}Next Steps:${colors.reset}`);
  console.log('1. Verify tables in Supabase dashboard');
  console.log('2. Test RLS policies are working correctly');
  console.log('3. Configure storage buckets in the dashboard');
  console.log('4. Set up cron jobs for scheduled tasks');
  console.log('5. Enable realtime subscriptions if needed');
}

// Additional setup reminders
console.log(`\n${colors.yellow}⚠️  Important Reminders:${colors.reset}`);
console.log('- Enable pg_cron extension in Supabase dashboard for scheduled jobs');
console.log('- Configure email templates in Authentication settings');
console.log('- Set up webhook endpoints in the dashboard');
console.log('- Review and adjust RLS policies for your use case');
console.log('- Configure backup schedules in production');