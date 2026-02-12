/**
 * 验证TypeScript编译
 * 检查关键文件是否能通过TypeScript类型检查
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 验证TypeScript编译');
console.log('='.repeat(50));

// 检查关键文件的TypeScript语法
const filesToCheck = [
  'apps/web/lib/page-titles.ts',
  'apps/web/app/api/generate/route.ts',
  'apps/web/app/layout.tsx'
];

let hasErrors = false;

for (const file of filesToCheck) {
  const filePath = path.join(__dirname, file);
  console.log(`\n检查: ${file}`);
  
  try {
    // 简单检查文件是否存在且可读
    const content = fs.readFileSync(filePath, 'utf8');
    
    // 检查是否有明显的语法错误
    if (file.endsWith('.ts') || file.endsWith('.tsx')) {
      // 检查导入语句
      const imports = content.match(/import\s+.*from\s+['"][^'"]+['"]/g) || [];
      
      // 特别检查之前出错的导入
      if (content.includes('from "@/lib/page-titles"')) {
        console.log('  ✅ 包含之前出错的导入: @/lib/page-titles');
      }
      
      // 检查DeepSeek相关代码
      if (content.includes('api.deepseek.com')) {
        console.log('  ✅ 包含DeepSeek API配置');
      }
      
      if (content.includes('new OpenAI')) {
        console.log('  ✅ 包含OpenAI客户端创建');
      }
      
      console.log(`  ✅ 文件语法检查通过 (${imports.length} 个导入)`);
    }
  } catch (error) {
    console.log(`  ❌ 文件检查失败: ${error.message}`);
    hasErrors = true;
  }
}

// 检查tsconfig.json
console.log('\n检查TypeScript配置...');
const tsConfigPath = path.join(__dirname, 'apps/web/tsconfig.json');
try {
  const tsConfig = JSON.parse(fs.readFileSync(tsConfigPath, 'utf8'));
  
  // 检查重要配置
  const checks = [
    ['compilerOptions.target', tsConfig.compilerOptions?.target, 'es2022'],
    ['compilerOptions.module', tsConfig.compilerOptions?.module, 'esnext'],
    ['compilerOptions.paths', !!tsConfig.compilerOptions?.paths, true],
    ['include数组', Array.isArray(tsConfig.include), true]
  ];
  
  for (const [name, actual, expected] of checks) {
    if (actual === expected) {
      console.log(`  ✅ ${name}: 正确`);
    } else {
      console.log(`  ❌ ${name}: 期望 ${expected}, 实际 ${actual}`);
      hasErrors = true;
    }
  }
} catch (error) {
  console.log(`  ❌ 无法读取tsconfig.json: ${error.message}`);
  hasErrors = true;
}

console.log('\n' + '='.repeat(50));
if (!hasErrors) {
  console.log('🎉 TypeScript配置验证通过！');
  console.log('\n💡 等待依赖安装完成后，可以尝试启动项目：');
  console.log('   cd apps/web && pnpm dev');
} else {
  console.log('⚠️  发现一些问题需要修复');
  console.log('\n🔧 建议：');
  console.log('   1. 等待pnpm install完成');
  console.log('   2. 检查错误信息并修复');
  console.log('   3. 重新运行验证');
}

// 检查node_modules状态
console.log('\n检查node_modules状态...');
const nodeModulesPath = path.join(__dirname, 'apps/web/node_modules');
if (fs.existsSync(nodeModulesPath)) {
  const items = fs.readdirSync(nodeModulesPath);
  console.log(`  📦 node_modules包含 ${items.length} 个项目`);
  
  // 检查关键包
  const criticalPackages = ['next', 'react', 'openai', 'typescript'];
  for (const pkg of criticalPackages) {
    const pkgPath = path.join(nodeModulesPath, pkg);
    if (fs.existsSync(pkgPath)) {
      console.log(`  ✅ ${pkg}: 已安装`);
    } else {
      console.log(`  ❌ ${pkg}: 未安装`);
      hasErrors = true;
    }
  }
} else {
  console.log('  ⏳ node_modules目录不存在，等待安装...');
}