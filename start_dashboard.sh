#!/bin/bash

echo "🚀 启动JSON-Render Dashboard Demo (使用DeepSeek API)"
echo "=============================================="

# 检查环境变量
if [ ! -f "apps/web/.env.local" ]; then
    echo "❌ 未找到.env.local文件"
    exit 1
fi

echo "✅ 环境变量已配置"
echo "🔑 API Key: $(grep DEEPSEEK_API_KEY apps/web/.env.local | cut -d'=' -f2 | cut -c1-10)..."
echo "🌐 API端点: https://api.deepseek.com"
echo "🤖 模型: deepseek-chat"

# 检查openai包是否安装
if pnpm list openai 2>/dev/null | grep -q "openai"; then
    echo "✅ openai包已安装"
else
    echo "📦 安装openai包..."
    pnpm add openai -w
fi

# 启动项目
echo ""
echo "📊 启动Dashboard..."
echo "📍 访问地址: http://localhost:3000"
echo ""

cd apps/web && pnpm dev