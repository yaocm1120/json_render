/**
 * 测试DeepSeek API连接
 * 使用提供的API Key: sk-452289bf6a4f43568220c571fcbcdda4
 */

const { OpenAI } = require('openai');

async function testDeepSeekAPI() {
  console.log('🧪 测试DeepSeek API连接...');
  console.log('API Key:', 'sk-452289bf6a4f43568220c571fcbcdda4'.substring(0, 10) + '...');
  
  // 创建DeepSeek客户端（OpenAI兼容格式）
  const client = new OpenAI({
    baseURL: 'https://api.deepseek.com',
    apiKey: 'sk-452289bf6a4f43568220c571fcbcdda4',
  });

  try {
    console.log('📡 发送测试请求...');
    
    const response = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: '你是一个有用的助手' },
        { role: 'user', content: '你好！请用一句话介绍你自己。' }
      ],
      stream: false,
      temperature: 0.7,
      max_tokens: 100
    });

    console.log('✅ API连接成功！');
    console.log('响应:', response.choices[0].message.content);
    console.log('使用Token:', response.usage.total_tokens);
    console.log('模型:', response.model);
    
    return true;
  } catch (error) {
    console.error('❌ API连接失败:');
    console.error('错误信息:', error.message);
    console.error('状态码:', error.status);
    console.error('错误代码:', error.code);
    
    if (error.status === 402) {
      console.error('\n⚠️  402错误：支付问题');
      console.error('   请确认:');
      console.error('   1. baseURL设置为 https://api.deepseek.com');
      console.error('   2. 不要使用OpenAI的默认端点');
      console.error('   3. 使用DeepSeek的API Key，不是OpenAI的');
    } else if (error.status === 401) {
      console.error('\n⚠️  401错误：API Key无效');
      console.error('   请检查API Key是否正确');
    } else if (error.code === 'ENOTFOUND') {
      console.error('\n⚠️  网络连接失败');
      console.error('   请检查网络连接和API端点');
    }
    
    return false;
  }
}

async function testStreaming() {
  console.log('\n🧪 测试流式响应...');
  
  const client = new OpenAI({
    baseURL: 'https://api.deepseek.com',
    apiKey: 'sk-452289bf6a4f43568220c571fcbcdda4',
  });

  try {
    const stream = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'user', content: '用流式方式回答：什么是人工智能？请简要说明。' }
      ],
      stream: true,
      temperature: 0.7,
      max_tokens: 200
    });

    console.log('流式响应开始:');
    let fullContent = '';
    let chunkCount = 0;
    
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        chunkCount++;
        process.stdout.write(content);
        fullContent += content;
      }
    }
    
    console.log('\n✅ 流式响应完成');
    console.log(`接收 ${chunkCount} 个chunk，总长度: ${fullContent.length} 字符`);
    return true;
  } catch (error) {
    console.error('❌ 流式响应失败:', error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('🚀 DeepSeek API测试');
  console.log('='.repeat(50));
  
  const apiTest = await testDeepSeekAPI();
  
  if (apiTest) {
    console.log('\n' + '='.repeat(50));
    await testStreaming();
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('🎉 测试完成！');
  
  if (apiTest) {
    console.log('\n💡 下一步：');
    console.log('1. 在json-render-base项目中安装openai包');
    console.log('2. 修改/apps/web/app/api/generate/route.ts文件');
    console.log('3. 设置DEEPSEEK_API_KEY环境变量');
    console.log('4. 启动项目测试');
  }
}

// 运行测试
runAllTests().catch(console.error);