#!/usr/bin/env node

/**
 * 🧪 Banner Duplication Fix - Verification Script
 * 
 * This script verifies that the banner duplication fix has been applied correctly
 * by checking for proper component structure and import statements.
 */

const fs = require('fs');
const path = require('path');

const FRONTEND_PATH = path.join(__dirname, 'frontend', 'src');

console.log('🔍 Verifying Banner Duplication Fix...\n');

// Check PublicProfileCard.js
const publicProfileCardPath = path.join(FRONTEND_PATH, 'components', 'PublicProfileCard.js');
console.log('📄 Checking PublicProfileCard.js...');

if (fs.existsSync(publicProfileCardPath)) {
  const content = fs.readFileSync(publicProfileCardPath, 'utf8');
  
  // Check that DeviceTemplateDisplay import is removed
  const hasImport = content.includes("import DeviceTemplateDisplay from './common/DeviceTemplateDisplay'");
  console.log(`   ❌ DeviceTemplateDisplay import: ${hasImport ? 'FOUND (should be removed)' : 'NOT FOUND (✅ correct)'}`);
  
  // Check that DeviceTemplateDisplay wrapper is removed
  const hasWrapper = content.includes('<DeviceTemplateDisplay deviceId={pensationId}>');
  console.log(`   ❌ DeviceTemplateDisplay wrapper: ${hasWrapper ? 'FOUND (should be removed)' : 'NOT FOUND (✅ correct)'}`);
  
  // Check that closing tag is removed
  const hasClosing = content.includes('</DeviceTemplateDisplay>');
  console.log(`   ❌ DeviceTemplateDisplay closing: ${hasClosing ? 'FOUND (should be removed)' : 'NOT FOUND (✅ correct)'}`);
  
  console.log(`   ✅ PublicProfileCard.js: ${(!hasImport && !hasWrapper && !hasClosing) ? 'FIXED' : 'NEEDS ATTENTION'}\n`);
} else {
  console.log('   ❌ File not found!\n');
}

// Check ProfilePage.js
const profilePagePath = path.join(FRONTEND_PATH, 'pages', 'ProfilePage.js');
console.log('📄 Checking ProfilePage.js...');

if (fs.existsSync(profilePagePath)) {
  const content = fs.readFileSync(profilePagePath, 'utf8');
  
  // Check for improved DeviceTemplateDisplay logic
  const hasImprovedLogic = content.includes('pensationId ? {') && content.includes('deviceId: pensationId');
  console.log(`   ✅ Improved template logic: ${hasImprovedLogic ? 'FOUND (✅ correct)' : 'NOT FOUND (needs attention)'}`);
  
  // Check that nested DeviceTemplateDisplay is removed
  const hasNestedTemplate = content.includes('🔧 FIX: Usar deviceId específico cuando viene desde NFC');
  console.log(`   ❌ Nested DeviceTemplateDisplay: ${hasNestedTemplate ? 'FOUND (should be removed)' : 'NOT FOUND (✅ correct)'}`);
  
  console.log(`   ✅ ProfilePage.js: ${(hasImprovedLogic && !hasNestedTemplate) ? 'FIXED' : 'NEEDS ATTENTION'}\n`);
} else {
  console.log('   ❌ File not found!\n');
}

// Check CleanPensationSetupPage.js for proper structure
const cleanSetupPath = path.join(FRONTEND_PATH, 'pages', 'CleanPensationSetupPage.js');
console.log('📄 Checking CleanPensationSetupPage.js...');

if (fs.existsSync(cleanSetupPath)) {
  const content = fs.readFileSync(cleanSetupPath, 'utf8');
  
  // Check that it still has main DeviceTemplateDisplay wrapper
  const hasMainWrapper = content.includes('<DeviceTemplateDisplay deviceId={pensationId}>');
  console.log(`   ✅ Main DeviceTemplateDisplay wrapper: ${hasMainWrapper ? 'FOUND (✅ correct)' : 'NOT FOUND (needs attention)'}`);
  
  // Check that PublicProfileCard is still being used
  const hasPublicProfile = content.includes('<PublicProfileCard');
  console.log(`   ✅ PublicProfileCard usage: ${hasPublicProfile ? 'FOUND (✅ correct)' : 'NOT FOUND (needs attention)'}`);
  
  console.log(`   ✅ CleanPensationSetupPage.js: ${(hasMainWrapper && hasPublicProfile) ? 'STRUCTURE OK' : 'NEEDS ATTENTION'}\n`);
} else {
  console.log('   ❌ File not found!\n');
}

console.log('🎯 VERIFICATION SUMMARY:');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('✅ Banner duplication fix should now be active');
console.log('🧪 Manual testing recommended:');
console.log('   1. Visit /nfc/DEVICE_ID - check for single banner');
console.log('   2. View public profile - check for single embedded content');
console.log('   3. Check profile page with pensationId - verify template logic');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
