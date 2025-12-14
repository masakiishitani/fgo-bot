import Anthropic from "@anthropic-ai/sdk";
import { FGO_KNOWLEDGE } from "@/lib/fgo-knowledge";

const client = new Anthropic();

export async function POST(request: Request) {
  try {
    const { message, history } = await request.json();

    const systemPrompt = `${FGO_KNOWLEDGE}

## 応答のルール
- 日本語で回答してください
- 上記の情報に基づいて回答してください
- 情報にない内容については「この情報は把握していません」と正直に答えてください
- ネタバレを含む内容なので、ユーザーは了承済みとして扱ってください
- 親しみやすく、FGOファン同士で話すようなトーンで回答してください
- 考察や推測を述べる際は「〜と考えられています」「〜の可能性があります」のように表現してください`;

    const messages = [
      ...history.map((h: { role: string; content: string }) => ({
        role: h.role as "user" | "assistant",
        content: h.content,
      })),
      { role: "user" as const, content: message },
    ];

    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages,
    });

    const textContent = response.content.find((block) => block.type === "text");
    const text = textContent && textContent.type === "text" ? textContent.text : "";

    return Response.json({ response: text });
  } catch (error) {
    console.error("Error:", error);
    return Response.json(
      { error: "エラーが発生しました" },
      { status: 500 }
    );
  }
}
