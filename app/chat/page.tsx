import { AppShell } from "@/components/layout/app-shell";
import { ChatAssistant } from "@/components/features/chat-assistant";

export default function ChatPage() {
  return (
    <AppShell title="AI Chat Assistant" subtitle="Multilingual text and voice support for crop, pest, weather, and market questions.">
      <ChatAssistant />
    </AppShell>
  );
}
