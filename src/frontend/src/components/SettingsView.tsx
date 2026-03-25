import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertTriangle,
  Brain,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Loader2,
  RefreshCw,
  Settings,
  Shield,
  Trash2,
} from "lucide-react";
import { type FC, useEffect, useState } from "react";
import { toast } from "sonner";
import type { ApiConfig } from "../backend";
import {
  useApiConfig,
  useClearConversation,
  useSaveApiConfig,
  useStartNewConversation,
} from "../hooks/useQueries";

const InfoCard: FC<{
  icon: React.ReactNode;
  title: string;
  value: string;
  desc: string;
}> = ({ icon, title, value, desc }) => (
  <div className="bg-secondary/40 border border-border rounded-xl p-4">
    <div className="flex items-center gap-2 mb-2">
      {icon}
      <span className="text-xs text-muted-foreground font-medium">{title}</span>
    </div>
    <div className="text-sm font-semibold text-foreground">{value}</div>
    <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
  </div>
);

export const SettingsView: FC = () => {
  const clearConversation = useClearConversation();
  const startNewConversation = useStartNewConversation();
  const { data: apiConfig, isLoading: configLoading } = useApiConfig();
  const saveApiConfig = useSaveApiConfig();

  const [clearing, setClearing] = useState(false);
  const [starting, setStarting] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const [form, setForm] = useState<ApiConfig>({
    userName: "",
    model: "gpt-4o-mini",
    baseUrl: "https://api.openai.com/v1",
    persona: "kira",
    apiKey: "",
  });

  useEffect(() => {
    if (apiConfig) {
      setForm(apiConfig);
    }
  }, [apiConfig]);

  const handleSaveConfig = async () => {
    try {
      await saveApiConfig.mutateAsync(form);
      toast.success("config saved");
    } catch {
      toast.error("failed to save config");
    }
  };

  const handleClear = async () => {
    setClearing(true);
    try {
      await clearConversation.mutateAsync();
      toast.success("conversation cleared");
    } catch {
      toast.error("failed to clear conversation");
    } finally {
      setClearing(false);
    }
  };

  const handleNew = async () => {
    setStarting(true);
    try {
      await startNewConversation.mutateAsync();
      toast.success("new conversation started");
    } catch {
      toast.error("failed to start new conversation");
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="flex flex-col h-full p-4 md:p-6 gap-6 overflow-auto">
      {/* Header */}
      <div>
        <h1 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Settings className="w-5 h-5 text-cyan" />
          Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          configure kira and manage your session.
        </p>
      </div>

      {/* API Configuration */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <KeyRound className="w-4 h-4 text-cyan" />
          API Configuration
        </h2>
        <div className="bg-card border border-border rounded-xl p-4 space-y-4">
          {configLoading ? (
            <div
              className="space-y-3"
              data-ocid="settings.api_config.loading_state"
            >
              {["u", "k", "b", "m"].map((id) => (
                <div key={id} className="space-y-1.5">
                  <div className="h-3 w-20 rounded bg-secondary animate-pulse" />
                  <div className="h-9 w-full rounded bg-secondary animate-pulse" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Username */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="username"
                    className="text-xs text-muted-foreground"
                  >
                    Username
                  </Label>
                  <Input
                    id="username"
                    data-ocid="settings.api_config.input"
                    value={form.userName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, userName: e.target.value }))
                    }
                    placeholder="your name"
                    className="bg-secondary/60 border-border text-sm h-9"
                  />
                </div>

                {/* Model */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="model"
                    className="text-xs text-muted-foreground"
                  >
                    Model
                  </Label>
                  <Input
                    id="model"
                    data-ocid="settings.model.input"
                    value={form.model}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, model: e.target.value }))
                    }
                    placeholder="gpt-4o-mini"
                    className="bg-secondary/60 border-border text-sm h-9"
                  />
                </div>
              </div>

              {/* Base URL */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="baseUrl"
                  className="text-xs text-muted-foreground"
                >
                  Base URL
                </Label>
                <Input
                  id="baseUrl"
                  data-ocid="settings.base_url.input"
                  value={form.baseUrl}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, baseUrl: e.target.value }))
                  }
                  placeholder="https://api.openai.com/v1"
                  className="bg-secondary/60 border-border text-sm h-9"
                />
              </div>

              {/* API Key */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="apiKey"
                  className="text-xs text-muted-foreground"
                >
                  API Key
                </Label>
                <div className="relative">
                  <Input
                    id="apiKey"
                    data-ocid="settings.api_key.input"
                    type={showKey ? "text" : "password"}
                    value={form.apiKey}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, apiKey: e.target.value }))
                    }
                    placeholder="sk-..."
                    className="bg-secondary/60 border-border text-sm h-9 pr-10 font-mono"
                  />
                  <button
                    type="button"
                    data-ocid="settings.api_key.toggle"
                    onClick={() => setShowKey((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showKey ? "Hide API key" : "Show API key"}
                  >
                    {showKey ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <p className="text-[10px] text-muted-foreground/60 flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  stored securely on-chain, never shared
                </p>
              </div>

              <Button
                data-ocid="settings.api_config.save_button"
                onClick={handleSaveConfig}
                disabled={saveApiConfig.isPending}
                size="sm"
                className="bg-accent text-accent-foreground hover:bg-accent/80"
              >
                {saveApiConfig.isPending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    saving...
                  </>
                ) : (
                  "save config"
                )}
              </Button>
            </>
          )}
        </div>
      </section>

      {/* Personality */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <Brain className="w-4 h-4 text-cyan" />
          Personality Profile
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <InfoCard
            icon={<Brain className="w-3.5 h-3.5 text-cyan" />}
            title="Identity"
            value="Kira"
            desc="Soul.js personality engine"
          />
          <InfoCard
            icon={<Shield className="w-3.5 h-3.5 text-success" />}
            title="Memory Mode"
            value="Persistent"
            desc="Episodic + semantic memory"
          />
          <InfoCard
            icon={<Info className="w-3.5 h-3.5 text-accent" />}
            title="Routing"
            value="IRIS Active"
            desc="Person-state response routing"
          />
          <InfoCard
            icon={<Settings className="w-3.5 h-3.5 text-muted-foreground" />}
            title="Brain Module"
            value="SOMA"
            desc="Coordinator engine v2"
          />
          <InfoCard
            icon={<AlertTriangle className="w-3.5 h-3.5 text-chart-4" />}
            title="Learning"
            value="Neuroplastic"
            desc="Permanent learning enabled"
          />
          <InfoCard
            icon={<RefreshCw className="w-3.5 h-3.5 text-cyan" />}
            title="Status"
            value="Online"
            desc="All systems nominal"
          />
        </div>
      </section>

      {/* Conversation management */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <RefreshCw className="w-4 h-4 text-cyan" />
          Conversation Management
        </h2>
        <div className="bg-card border border-border rounded-xl divide-y divide-border overflow-hidden">
          {/* Start new */}
          <div className="flex items-center justify-between p-4">
            <div>
              <div className="text-sm font-medium text-foreground">
                Start New Conversation
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                begin a fresh session while preserving memory
              </div>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  data-ocid="settings.new_conversation.open_modal_button"
                  variant="outline"
                  size="sm"
                  className="border-accent/30 text-cyan hover:bg-accent/10 hover:border-accent/50"
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                  New
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent
                data-ocid="settings.new_conversation.dialog"
                className="bg-card border-border"
              >
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-foreground">
                    start new conversation?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-muted-foreground">
                    this will end the current conversation and start a fresh
                    one. memory entries are preserved.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel
                    data-ocid="settings.new_conversation.cancel_button"
                    className="border-border hover:bg-secondary"
                  >
                    cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    data-ocid="settings.new_conversation.confirm_button"
                    onClick={handleNew}
                    disabled={starting}
                    className="bg-accent text-accent-foreground hover:bg-accent/80"
                  >
                    {starting ? "starting..." : "start new"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          {/* Clear conversation */}
          <div className="flex items-center justify-between p-4">
            <div>
              <div className="text-sm font-medium text-foreground">
                Clear Conversation History
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                permanently delete all messages in the current session
              </div>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  data-ocid="settings.clear_conversation.open_modal_button"
                  variant="outline"
                  size="sm"
                  className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:border-destructive/50"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                  Clear
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent
                data-ocid="settings.clear_conversation.dialog"
                className="bg-card border-border"
              >
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-foreground">
                    clear conversation?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-muted-foreground">
                    permanently deletes all messages in this conversation.
                    cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel
                    data-ocid="settings.clear_conversation.cancel_button"
                    className="border-border hover:bg-secondary"
                  >
                    cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    data-ocid="settings.clear_conversation.confirm_button"
                    onClick={handleClear}
                    disabled={clearing}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/80"
                  >
                    {clearing ? "clearing..." : "clear history"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <Info className="w-4 h-4 text-cyan" />
          About Kira
        </h2>
        <div className="bg-card border border-border rounded-xl p-4 space-y-2">
          <p className="text-sm text-muted-foreground leading-relaxed">
            kira is an AI built on a cognitive neuroscience-inspired
            architecture with persistent memory, emotional state modeling, and
            adaptive learning. originally built for Termux, now running on the
            Internet Computer.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              "Soul.js",
              "IRIS Router",
              "SOMA Brain",
              "Episodic Memory",
              "Semantic Search",
              "Neuroplasticity",
            ].map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-accent/10 text-cyan border border-accent/20"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
