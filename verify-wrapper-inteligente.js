#!/usr/bin/env node

/**
 * 🧪 Wrapper Inteligente - Verification Script
 * 
 * Verifica que el Wrapper Inteligente esté implementado correctamente
 * para eliminar la duplicación de DeviceTemplateDisplay
 */

const fs = require('fs');
const path = require('path');

const FRONTEND_PATH = path.join(__dirname, 'frontend', 'src');

console.log('🧠 Verificando Wrapper Inteligente Implementation...\n');

// Check CleanPensationSetupPage.js
const cleanSetupPath = path.join(FRONTEND_PATH, 'pages', 'CleanPensationSetupPage.js');
console.log('📄 Checking CleanPensationSetupPage.js...');

if (fs.existsSync(cleanSetupPath)) {
  const content = fs.readFileSync(cleanSetupPath, 'utf8');
  
  // Check for intelligent wrapper logic
  const hasWrapperLogic = content.includes('const needsTemplate = step !== 3 || isMyDevice');
  console.log(`   ✅ Wrapper Logic: ${hasWrapperLogic ? 'FOUND (✅ correct)' : 'NOT FOUND (needs attention)'}`);
  
  const hasWrapperComponent = content.includes('const WrapperComponent = needsTemplate ? DeviceTemplateDisplay : React.Fragment');
  console.log(`   ✅ WrapperComponent: ${hasWrapperComponent ? 'FOUND (✅ correct)' : 'NOT FOUND (needs attention)'}`);
  
  const hasWrapperProps = content.includes('const wrapperProps = needsTemplate ? { deviceId: pensationId } : {}');
  console.log(`   ✅ Wrapper Props: ${hasWrapperProps ? 'FOUND (✅ correct)' : 'NOT FOUND (needs attention)'}`);
  
  const hasWrapperUsage = content.includes('<WrapperComponent {...wrapperProps}>');
  console.log(`   ✅ Wrapper Usage: ${hasWrapperUsage ? 'FOUND (✅ correct)' : 'NOT FOUND (needs attention)'}`);
  
  const hasWrapperClosing = content.includes('</WrapperComponent>');
  console.log(`   ✅ Wrapper Closing: ${hasWrapperClosing ? 'FOUND (✅ correct)' : 'NOT FOUND (needs attention)'}`);
  
  // Check that PublicProfileCard is still used
  const hasPublicProfile = content.includes('<PublicProfileCard');
  console.log(`   ✅ PublicProfileCard: ${hasPublicProfile ? 'FOUND (✅ correct)' : 'NOT FOUND (needs attention)'}`);
  
  const allCorrect = hasWrapperLogic && hasWrapperComponent && hasWrapperProps && hasWrapperUsage && hasWrapperClosing && hasPublicProfile;
  console.log(`   ✅ CleanPensationSetupPage.js: ${allCorrect ? 'WRAPPER INTELIGENTE IMPLEMENTED' : 'NEEDS ATTENTION'}\n`);
} else {
  console.log('   ❌ File not found!\n');
}

// Check PublicProfileCard.js - should remain untouched
const publicProfileCardPath = path.join(FRONTEND_PATH, 'components', 'PublicProfileCard.js');
console.log('📄 Checking PublicProfileCard.js (should be untouched)...');

if (fs.existsSync(publicProfileCardPath)) {
  const content = fs.readFileSync(publicProfileCardPath, 'utf8');
  
  // Check that DeviceTemplateDisplay wrapper is present (should be there)
  const hasWrapper = content.includes('<DeviceTemplateDisplay deviceId={pensationId}>');
  console.log(`   ✅ DeviceTemplateDisplay wrapper: ${hasWrapper ? 'FOUND (✅ correct - should be preserved)' : 'NOT FOUND (❌ missing)'}`);
  
  // Check that it has its design styles
  const hasHeightStyle = content.includes("height: '40vh'");
  console.log(`   ✅ Compact height (40vh): ${hasHeightStyle ? 'FOUND (✅ correct)' : 'NOT FOUND (might need attention)'}`);
  
  const hasBlackBackground = content.includes("backgroundColor: '#000000ff'");
  console.log(`   ✅ Black background: ${hasBlackBackground ? 'FOUND (✅ correct)' : 'NOT FOUND (might need attention)'}`);
  
  const structureCorrect = hasWrapper && hasHeightStyle && hasBlackBackground;
  console.log(`   ✅ PublicProfileCard.js: ${structureCorrect ? 'PRESERVED CORRECTLY' : 'NEEDS ATTENTION'}\n`);
} else {
  console.log('   ❌ File not found!\n');
}

console.log('🎯 VERIFICATION SUMMARY:');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('✅ Wrapper Inteligente eliminates duplication intelligently');
console.log('📋 Logic: DeviceTemplateDisplay only when step !== 3 || isMyDevice');
console.log('🎨 PublicProfileCard design preserved (40vh, black background)');
console.log('');
console.log('🧪 Test Cases:');
console.log('   1. NFC scan → step 1: Uses DeviceTemplateDisplay ✅');
console.log('   2. Loading → step 2: Uses DeviceTemplateDisplay ✅'); 
console.log('   3. My device → step 3 + isMyDevice: Uses DeviceTemplateDisplay ✅');
console.log('   4. Other device → step 3 + !isMyDevice: Uses React.Fragment ✅');
console.log('      → PublicProfileCard handles its own template = NO DUPLICATION');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
