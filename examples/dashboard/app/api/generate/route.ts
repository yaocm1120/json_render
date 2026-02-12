import { streamText } from "ai";
import { buildUserPrompt } from "@json-render/core";
import { dashboardCatalog } from "@/lib/render/catalog";

export const maxDuration = 30;

const SYSTEM_PROMPT = dashboardCatalog.prompt();

const DEFAULT_MODEL = "anthropic/claude-haiku-4.5";

export async function POST(req: Request) {
  const { prompt, context } = await req.json();

  const userPrompt = buildUserPrompt({
    prompt,
    state: context?.data,
  });

  const result = streamText({
    model: process.env.AI_GATEWAY_MODEL || DEFAULT_MODEL,
    system: SYSTEM_PROMPT,
    prompt: userPrompt,
    temperature: 0.7,
  });

  return result.toTextStreamResponse();
}
//
// export const maxDuration = 30;
//
// // 辅助函数：创建模拟流式响应
// function createMockStreamResponse(): Response {
//   const encoder = new TextEncoder();
//   const mockStream = new ReadableStream({
//     start(controller) {
//       controller.enqueue(encoder.encode('data: {"type":"start"}\n\n'));
//
//       setTimeout(() => {
//         controller.enqueue(encoder.encode('data: {"type":"chunk","content":"使用模拟数据生成中..."}\n\n'));
//       }, 100);
//
//       setTimeout(() => {
//         controller.enqueue(encoder.encode(`data: ${JSON.stringify({
//           type: "completion",
//           completion: JSON.stringify("ycmycm")
//         })}\n\n`));
//         controller.enqueue(encoder.encode('data: [DONE]\n\n'));
//         controller.close();
//       }, 500);
//     }
//   });
//
//   return new Response(mockStream, {
//     headers: {
//       'Content-Type': 'text/event-stream',
//       'Cache-Control': 'no-cache',
//       'Connection': 'keep-alive',
//     }
//   });
// }
//
// export async function POST(req: Request) {
//   // 总是返回模拟数据（先让服务器启动）
//   return createMockStreamResponse();
// }