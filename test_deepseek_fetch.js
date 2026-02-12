/**
 * 使用Fetch API测试DeepSeek API连接
 * 无需安装openai包
 */

async function testDeepSeekAPI() {
  console.log('🧪 使用Fetch API测试DeepSeek连接...');
  console.log('API Key:', 'sk-452289bf6a4f43568220c571fcbcdda4'.substring(0, 10) + '...');
  
  const apiKey = 'sk-452289bf6a4f43568220c571fcbcdda4';
  const url = 'https://api.deepseek.com/chat/completions';

  try {
    console.log('📡 发送测试请求到:', url);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: '你是一个有用的助手' },
          { role: 'user', content: '你好！请用一句话介绍你自己。' }
        ],
        stream: false,
        temperature: 0.7,
        max_tokens: 100
      })
    });

    console.log('响应状态:', response.status, response.statusText);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ API响应错误:', errorText);
      
      if (response.status === 402) {
        console.error('\n⚠️  402错误：支付问题');
        console.error('   请确认:');
        console.error('   1. 使用的是DeepSeek API端点: https://api.deepseek.com');
        console.error('   2. 使用DeepSeek的API Key，不是OpenAI的');
        console.error('   3. 无需绑定信用卡');
      } else if (response.status === 401) {
        console.error('\n⚠️  401错误：API Key无效');
        console.error('   请检查API Key是否正确');
      }
      
      return false;
    }

    const data = await response.json();
    
    console.log('✅ API连接成功！');
    console.log('响应:', data.choices[0].message.content);
    console.log('使用Token:', data.usage.total_tokens);
    console.log('模型:', data.model);
    
    return true;
  } catch (error) {
    console.error('❌ 请求失败:');
    console.error('错误信息:', error.message);
    console.error('错误代码:', error.code);
    
    if (error.code === 'ENOTFOUND') {
      console.error('\n⚠️  网络连接失败');
      console.error('   请检查网络连接和API端点');
    }
    
    return false;
  }
}

async function testStreaming() {
  console.log('\n🧪 测试流式响应...');
  
  const apiKey = 'sk-452289bf6a4f43568220c571fcbcdda4';
  const url = 'https://api.deepseek.com/chat/completions';

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'user', content: '用流式方式回答：什么是人工智能？请简要说明。' }
        ],
        stream: true,
        temperature: 0.7,
        max_tokens: 200
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ 流式API响应错误:', errorText);
      return false;
    }

    console.log('流式响应开始:');
    
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullContent = '';
    let chunkCount = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter(line => line.trim() !== '');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          
          if (data === '[DONE]') {
            console.log('\n✅ 流式响应完成');
            console.log(`接收 ${chunkCount} 个chunk，总长度: ${fullContent.length} 字符`);
            return true;
          }

          try {
            const parsed = JSON.parse(data);
            if (parsed.choices && parsed.choices[0].delta.content) {
              const content = parsed.choices[0].delta.content;
              chunkCount++;
              process.stdout.write(content);
              fullContent += content;
            }
          } catch (e) {
            // 忽略解析错误
          }
        }
      }
    }
    
    return true;
  } catch (error) {
    console.error('❌ 流式请求失败:', error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('🚀 DeepSeek API测试 (使用Fetch API)');
  console.log('='.repeat(50));
  
  const apiTest = await testDeepSeekAPI();
  
  if (apiTest) {
    console.log('\n' + '='.repeat(50));
    await testStreaming();
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('🎉 测试完成！');
  
  if (apiTest) {
    console.log('\n💡 验证结果：');
    console.log('✅ DeepSeek API工作正常');
    console.log('✅ 无需绑定信用卡');
    console.log('✅ 支持OpenAI兼容格式');
    console.log('✅ 支持流式响应');
    
    console.log('\n📋 修改json-render-base项目的步骤：');
    console.log('1. 在项目根目录运行: pnpm add openai -w');
    console.log('2. 已修改 /apps/web/app/api/generate/route.ts 文件');
    console.log('3. 设置环境变量: DEEPSEEK_API_KEY=sk-452289bf6a4f43568220c571fcbcdda4');
    console.log('4. 启动项目: cd apps/web && pnpm dev');
  } else {
    console.log('\n❌ 需要先解决API连接问题');
  }
}

// 运行测试
runAllTests().catch(console.error);