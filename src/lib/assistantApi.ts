import { ApiError, apiPost } from "./api";
import { runClientFallbackAssistant } from "./assistantFallback";
import type { AssistantChatRequest, AssistantChatResponse } from "./types";

/**
 * Calls POST /api/assistant/chat on the backend. If the backend endpoint is unavailable
 * (e.g. an older hosted deployment), falls back cleanly to live /schemes + /recommendations
 * retrieval so the assistant always works.
 */
export async function sendAssistantMessage(
  payload: AssistantChatRequest,
): Promise<AssistantChatResponse> {
  try {
    return await apiPost<AssistantChatResponse>("/assistant/chat", payload);
  } catch (err) {
    if (err instanceof ApiError && err.status !== 404 && err.status !== 405 && err.status < 500) {
      throw err;
    }
    return runClientFallbackAssistant(payload);
  }
}
