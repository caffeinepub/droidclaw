import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Cpu, Database, RefreshCw, Zap } from "lucide-react";
import type { FC } from "react";
import type { EmotionalState } from "../backend";
import { useEmotionalState, useMemoryLog } from "../hooks/useQueries";
import { relativeTime } from "../utils/time";

interface MeterProps {
  label: string;
  value: number;
  color: string;
  inverted?: boolean;
}

const EmotionMeter: FC<MeterProps> = ({ label, value, color }) => (
  <div>
    <div className="flex items-center justify-between mb-1">
      <span className="text-[11px] text-muted-foreground font-medium">
        {label}
      </span>
      <span className="text-[11px] font-semibold" style={{ color }}>
        {value}%
      </span>
    </div>
    <div className="w-full h-1 rounded-full bg-secondary overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${value}%`, background: color }}
      />
    </div>
  </div>
);

function getEnergyColor(v: number): string {
  if (v >= 65) return "oklch(0.75 0.18 150)";
  if (v >= 35) return "oklch(0.80 0.18 85)";
  return "oklch(0.72 0.18 55)";
}

function getTensionColor(v: number): string {
  if (v <= 30) return "oklch(0.75 0.18 150)";
  if (v <= 60) return "oklch(0.80 0.18 55)";
  return "oklch(0.65 0.22 25)";
}

function getConnectionColor(v: number): string {
  const l = 0.5 + (v / 100) * 0.3;
  return `oklch(${l.toFixed(2)} 0.18 210)`;
}

function getFocusColor(v: number): string {
  const l = 0.5 + (v / 100) * 0.3;
  return `oklch(${l.toFixed(2)} 0.16 275)`;
}

function getMoodFromState(state: EmotionalState): string {
  return state.currentMood || "Neutral";
}

interface SidebarProps {
  onRefresh?: () => void;
}

export const Sidebar: FC<SidebarProps> = ({ onRefresh }) => {
  const { data: emotionalState, isLoading: emotionLoading } =
    useEmotionalState();
  const { data: memoryLog, isLoading: memoryLoading } = useMemoryLog();

  const energy = emotionalState ? Number(emotionalState.energy) : 65;
  const tension = emotionalState ? Number(emotionalState.tension) : 20;
  const connection = emotionalState ? Number(emotionalState.connection) : 50;
  const focus = emotionalState ? Number(emotionalState.focus) : 70;
  const mood = emotionalState ? getMoodFromState(emotionalState) : "Neutral";

  return (
    <aside className="flex flex-col h-full bg-card border-r border-border">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan" />
          <span className="text-sm font-semibold text-foreground">Kira</span>
        </div>
        <button
          type="button"
          data-ocid="sidebar.refresh.button"
          onClick={onRefresh}
          className="p-1.5 rounded-md text-muted-foreground hover:text-cyan hover:bg-accent/10 transition-colors"
          aria-label="Refresh state"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Emotional State meters */}
      <div className="px-4 py-4 space-y-3 border-b border-border">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-muted-foreground font-medium">
            Emotional State
          </span>
          {emotionLoading ? (
            <Skeleton className="w-12 h-3" />
          ) : (
            <span className="text-xs font-semibold text-cyan">{mood}</span>
          )}
        </div>

        {emotionLoading ? (
          <div className="space-y-2.5">
            {["e", "t", "c", "f"].map((id) => (
              <Skeleton key={id} className="w-full h-4 rounded" />
            ))}
          </div>
        ) : (
          <div className="space-y-2.5">
            <EmotionMeter
              label="Energy"
              value={energy}
              color={getEnergyColor(energy)}
            />
            <EmotionMeter
              label="Tension"
              value={tension}
              color={getTensionColor(tension)}
            />
            <EmotionMeter
              label="Connection"
              value={connection}
              color={getConnectionColor(connection)}
            />
            <EmotionMeter
              label="Focus"
              value={focus}
              color={getFocusColor(focus)}
            />
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-px border-b border-border bg-border">
        <div className="bg-card px-4 py-3">
          <div className="flex items-center gap-1.5 mb-0.5">
            <Zap className="w-3 h-3 text-cyan" />
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
              Active
            </span>
          </div>
          <span className="text-sm font-bold text-foreground">1</span>
        </div>
        <div className="bg-card px-4 py-3">
          <div className="flex items-center gap-1.5 mb-0.5">
            <div className="w-3 h-3 flex items-center justify-center">
              <div className="w-2 h-2 border border-cyan rounded-sm" />
            </div>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
              Latency
            </span>
          </div>
          <span className="text-sm font-bold text-foreground">--ms</span>
        </div>
      </div>

      {/* Memory Log */}
      <div className="flex flex-col flex-1 min-h-0">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-cyan" />
            <span className="text-xs font-semibold text-foreground">
              Memory Log
            </span>
          </div>
          {memoryLog && (
            <span className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
              {memoryLog.length}
            </span>
          )}
        </div>
        <ScrollArea className="flex-1">
          <div className="px-4 py-2 space-y-2" data-ocid="memory.log.list">
            {memoryLoading ? (
              ["sk-0", "sk-1", "sk-2", "sk-3"].map((id) => (
                <div key={id} className="space-y-1">
                  <Skeleton className="w-full h-3" />
                  <Skeleton className="w-16 h-2" />
                </div>
              ))
            ) : memoryLog && memoryLog.length > 0 ? (
              memoryLog.slice(0, 20).map((entry, i) => (
                <div
                  key={`${String(entry.timestamp)}-${i}`}
                  data-ocid={`memory.log.item.${i + 1}`}
                  className="group"
                >
                  <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2 group-hover:text-foreground transition-colors">
                    {entry.text}
                  </p>
                  <span className="text-[10px] text-muted-foreground/60">
                    {relativeTime(entry.timestamp)}
                  </span>
                </div>
              ))
            ) : (
              <div
                data-ocid="memory.log.empty_state"
                className="py-6 text-center"
              >
                <Database className="w-6 h-6 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">
                  no memory entries yet
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </aside>
  );
};
