export async function sendAIResponse(userId: string, message: string): Promise<string> {
    // Server-side for production (Cloud Function calling Gemini)
    // Placeholder
    return `AI Response to: ${message}. Use Remote Config for logic control.`;
}

export const CHAT_COLLECTION = 'chats';
