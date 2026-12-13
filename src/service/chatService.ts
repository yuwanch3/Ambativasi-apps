import API_URL, { apiFetch } from "../../config";
import type { ChatSumber } from "../services/progressApi";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  /** Bagian materi yang dipakai Amba untuk menjawab. */
  sumber?: ChatSumber[];
}

export type ChatContextInput = {
  subject?: string;
  topic?: string;
  mapel?: string;
  seri?: string;
  fokus_id?: string;
  /** "en" meminta jawaban bahasa Inggris; diabaikan server versi lama. */
  bahasa?: string;
};

export type ChatResult = {
  reply: string;
  sumber: ChatSumber[];
};

export async function chatWithGemini(
  messages: ChatMessage[],
  context?: ChatContextInput,
): Promise<ChatResult> {
  try {
    const response = await apiFetch(`${API_URL}/asisten-ai.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, context }),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Gagal memproses chat.");
    }

    return {
      reply: data.reply ?? "",
      sumber: Array.isArray(data.sumber) ? (data.sumber as ChatSumber[]) : [],
    };
  } catch (error: any) {
    console.error("Chat Error:", error);
    throw error;
  }
}
