import { Toaster } from "@/components/ui/sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { AppHeader } from "./components/AppHeader";
import { ChatPanel } from "./components/ChatPanel";
import { MemoryView } from "./components/MemoryView";
import { Sidebar } from "./components/Sidebar";

type View = "chat" | "memory";

export default function App() {
  const [activeView, setActiveView] = useState<View>("chat");
  const queryClient = useQueryClient();

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries();
  }, [queryClient]);

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <AppHeader activeView={activeView} onViewChange={setActiveView} />

      <main className="flex flex-1 min-h-0">
        {activeView === "chat" ? (
          <>
            {/* Sidebar — hidden on small screens */}
            <div className="hidden md:flex w-[280px] lg:w-[300px] flex-shrink-0 h-full border-r border-border">
              <Sidebar onRefresh={handleRefresh} />
            </div>

            {/* Chat panel */}
            <div className="flex-1 flex flex-col min-w-0 h-full">
              <ChatPanel />
            </div>
          </>
        ) : (
          <div className="flex-1 min-w-0 overflow-auto">
            <MemoryView />
          </div>
        )}
      </main>

      {/* Mobile status bar for chat view */}
      {activeView === "chat" && (
        <div className="md:hidden border-t border-border bg-card px-4 py-2 flex gap-3 overflow-x-auto">
          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            <span>Online</span>
          </div>
          <div className="flex-1" />
          <span className="text-xs text-muted-foreground flex-shrink-0">
            Kira
          </span>
        </div>
      )}

      <footer className="flex items-center justify-center py-2 px-4 text-[11px] text-muted-foreground/40 border-t border-border/50 flex-shrink-0">
        © {new Date().getFullYear()}.{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-1 hover:text-muted-foreground transition-colors"
        >
          Built with ♥ using caffeine.ai
        </a>
      </footer>

      <Toaster />
    </div>
  );
}
