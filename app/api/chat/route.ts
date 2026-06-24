import { apiHandler, parseJson } from "@/lib/api";
import { answerFarmingQuestion, type ChatTurn } from "@/lib/chat";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { chatRequestSchema } from "@/lib/validation";
import { z } from "zod";

const chatRequestWithHistorySchema = chatRequestSchema.extend({
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string()
      })
    )
    .optional()
});

export async function POST(request: Request) {
  return apiHandler(
    request,
    async () => {
      const input = await parseJson(request, chatRequestWithHistorySchema);
      const history = (input.history ?? []) as ChatTurn[];
      const answer = await answerFarmingQuestion(input.message, input.language, input.location, history);

      if (databaseEnabled) {
        await prisma.chatHistory.create({
          data: { role: "USER", content: input.message, language: input.language }
        });
        await prisma.chatHistory.create({
          data: {
            role: "ASSISTANT",
            content: answer.answer,
            language: input.language,
            metadata: JSON.stringify({ sources: answer.sources, nextActions: answer.nextActions })
          }
        });
      }

      return { answer };
    },
    { limit: 40 }
  );
}
