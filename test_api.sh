#!/bin/bash

echo "🧪 测试JSON-Render Dashboard API"
echo "================================="

# 测试健康检查
echo "1. 测试健康检查端点..."
curl -s http://localhost:3000/api/health | jq . || echo "响应: $(curl -s http://localhost:3000/api/health)"

echo ""
echo "2. 测试DeepSeek API集成..."
echo "   发送测试生成请求..."

# 创建测试请求
TEST_REQUEST='{
  "prompt": "创建一个用户登录表单",
  "context": {}
}'

# 发送请求
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d "$TEST_REQUEST" \
  --max-time 10 \
  | head -c 500

echo ""
echo "..."
echo ""
echo "✅ 测试完成"
echo "💡 打开浏览器访问: http://localhost:3000"
echo "📝 在Dashboard中测试UI生成功能"