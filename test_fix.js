/**
 * 测试修复后的项目
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 测试项目修复状态');
console.log('='.repeat(50));

// 1. 检查根目录package.json
console.log('1. 检查根目录package.json...');
const rootPackageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));

if (rootPackageJson.dependencies) {
  console.log('❌ 根目录package.json仍有dependencies字段');
  console.log('   应该只有devDependencies');
} else {
  console.log('✅ 根目录package.json正确：只有devDependencies');
}

// 2. 检查apps/web package.json
console.log('\n2. 检查apps/web package.json...');
const webPackageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'apps/web/package.json'), 'utf8'));

if (webPackageJson.dependencies.openai) {
  console.log(`✅ apps/web package.json包含openai: ${webPackageJson.dependencies.openai}`);
} else {
  console.log('❌ apps/web package.json缺少openai依赖');
}

// 3. 检查TypeScript路径解析
console.log('\n3. 检查TypeScript配置...');
const tsConfigPath = path.join(__dirname, 'apps/web/tsconfig.json');
if (fs.existsSync(tsConfigPath)) {
  const tsConfig = JSON.parse(fs.readFileSync(tsConfigPath, 'utf8'));
  
  if (tsConfig.compilerOptions?.paths?.["@/*"]) {
    console.log('✅ TypeScript路径别名配置正确');
    console.log(`   路径映射: @/* -> ${tsConfig.compilerOptions.paths["@/*"][0]}`);
  } else {
    console.log('❌ TypeScript路径别名配置缺失');
  }
} else {
  console.log('❌ 未找到tsconfig.json');
}

// 4. 检查关键文件是否存在
console.log('\n4. 检查关键文件...');
const criticalFiles = [
  'apps/web/lib/page-titles.ts',
  'apps/web/app/api/generate/route.ts',
  'apps/web/.env.local'
];

let allFilesExist = true;
for (const file of criticalFiles) {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} 存在`);
  } else {
    console.log(`❌ ${file} 不存在`);
    allFilesExist = false;
  }
}

// 5. 检查DeepSeek API配置
console.log('\n5. 检查DeepSeek API配置...');
const envPath = path.join(__dirname, 'apps/web/.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  if (envContent.includes('DEEPSEEK_API_KEY')) {
    console.log('✅ .env.local包含DEEPSEEK_API_KEY');
  } else {
    console.log('❌ .env.local缺少DEEPSEEK_API_KEY');
  }
  
  if (envContent.includes('sk-452289bf6a4f43568220c571fcbcdda4')) {
    console.log('✅ 包含正确的API Key');
  }
} else {
  console.log('❌ 未找到.env.local文件');
}

console.log('\n' + '='.repeat(50));
console.log('📋 修复总结:');

if (!rootPackageJson.dependencies && 
    webPackageJson.dependencies.openai && 
    allFilesExist) {
  console.log('✅ 所有修复已完成');
  console.log('\n💡 下一步:');
  console.log('1. 等待pnpm install完成');
  console.log('2. 启动项目: cd apps/web && pnpm dev');
  console.log('3. 访问: http://localhost:3000');
} else {
  console.log('❌ 需要进一步修复');
  console.log('\n⚠️  需要检查的问题:');
  if (rootPackageJson.dependencies) console.log('   - 根目录package.json仍有dependencies');
  if (!webPackageJson.dependencies.openai) console.log('   - apps/web缺少openai依赖');
  if (!allFilesExist) console.log('   - 缺少关键文件');
}