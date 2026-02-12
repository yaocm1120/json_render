import { OpenAI } from "openai";
import { headers } from "next/headers";
import { buildUserPrompt } from "@json-render/core";
import { minuteRateLimit, dailyRateLimit } from "@/lib/rate-limit";
import { playgroundCatalog } from "@/lib/render/catalog";

export const maxDuration = 30;

const SYSTEM_PROMPT = playgroundCatalog.prompt({
  customRules: [
    "NEVER use viewport height classes (min-h-screen, h-screen) - the UI renders inside a fixed-size container.",
    "NEVER use page background colors (bg-gray-50) - the container has its own background.",
    "For forms or small UIs: use Card as root with maxWidth:'sm' or 'md' and centered:true.",
    "For content-heavy UIs (blogs, dashboards, product listings): use Stack or Grid as root. Use Grid with 2-3 columns for card layouts.",
    "Wrap each repeated item in a Card for visual separation and structure.",
    "Use realistic, professional sample data. Include 3-5 items with varied content. Never leave state arrays empty.",
  ],
});

const MAX_PROMPT_LENGTH = 500;
const DEEPSEEK_MODEL = "deepseek-chat";

// 创建DeepSeek客户端（OpenAI兼容格式）
const createDeepSeekClient = () => {
  const apiKey = process.env.DEEPSEEK_API_KEY || "sk-452289bf6a4f43568220c571fcbcdda4";
  
  console.log("🔑 使用DeepSeek API Key:", apiKey.substring(0, 10) + "...");
  
  return new OpenAI({
    baseURL: "https://api.deepseek.com", // 关键：DeepSeek API端点
    apiKey: apiKey,
    // 不需要绑定信用卡
  });
};

export async function POST(req: Request) {
  // Get client IP for rate limiting
  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for")?.split(",")[0] ?? "anonymous";

  // Check rate limits (minute and daily)
  const [minuteResult, dailyResult] = await Promise.all([
    minuteRateLimit.limit(ip),
    dailyRateLimit.limit(ip),
  ]);

  if (!minuteResult.success || !dailyResult.success) {
    const isMinuteLimit = !minuteResult.success;
    return new Response(
      JSON.stringify({
        error: "Rate limit exceeded",
        message: isMinuteLimit
          ? "Too many requests. Please wait a moment before trying again."
          : "Daily limit reached. Please try again tomorrow.",
      }),
      {
        status: 429,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  const { prompt, context } = await req.json();

  const userPrompt = buildUserPrompt({
    prompt,
    currentSpec: context?.previousSpec,
    maxPromptLength: MAX_PROMPT_LENGTH,
  });

  console.log("📨 收到生成请求，提示长度:", userPrompt.length);
  console.log("🤖 使用模型:", DEEPSEEK_MODEL);

  const deepseekClient = createDeepSeekClient();

  try {
    // 使用DeepSeek客户端进行流式响应
    const stream = await deepseekClient.chat.completions.create({
      model: DEEPSEEK_MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      stream: true,
      temperature: 0.7,
      max_tokens: 2000,
    });

    console.log("✅ DeepSeek API连接成功，开始流式响应");

    const encoder = new TextEncoder();
    
    return new Response(
      new ReadableStream({
        async start(controller) {
          try {
            let chunkCount = 0;
            for await (const chunk of stream) {
              const content = chunk.choices[0]?.delta?.content || "";
              if (content) {
                chunkCount++;
                controller.enqueue(encoder.encode(content));
              }
            }
            console.log(`✅ 流式响应完成，发送 ${chunkCount} 个chunk`);
            controller.close();
          } catch (error) {
            console.error("❌ 流式处理错误:", error);
            controller.error(error);
          }
        },
      }),
      {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      }
    );
  } catch (error: any) {
    console.error("❌ DeepSeek API错误:", error.message);
    console.error("错误详情:", error);
    
    // 处理特定错误
    let statusCode = 500;
    let errorMessage = "Internal server error";
    let suggestion = "";
    
    if (error.status === 401) {
      statusCode = 401;
      errorMessage = "API Key无效或过期";
      suggestion = "请检查DEEPSEEK_API_KEY环境变量";
    } else if (error.status === 429) {
      statusCode = 429;
      errorMessage = "请求过于频繁，请稍后重试";
    } else if (error.status === 402) {
      statusCode = 402;
      errorMessage = "支付问题";
      suggestion = "请确认baseURL设置为 https://api.deepseek.com（不是OpenAI的端点）";
    } else if (error.code === "ENOTFOUND") {
      errorMessage = "网络连接失败";
      suggestion = "请检查网络连接和API端点配置";
    } else {
      errorMessage = error.message || "Unknown error";
    }
    
    return new Response(
      JSON.stringify({ 
        error: errorMessage,
        code: error.status || error.code,
        suggestion,
        details: process.env.NODE_ENV === "development" ? error.stack : undefined
      }),
      {
        status: statusCode,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}