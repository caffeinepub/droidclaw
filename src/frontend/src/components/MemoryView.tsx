import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, Database, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type FC, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  useAllMemory,
  useRemoveMemory,
  useStoreMemory,
  useUpdateMemory,
} from "../hooks/useQueries";

export const MemoryView: FC = () => {
  const { data: memory, isLoading } = useAllMemory();
  const storeMemory = useStoreMemory();
  const removeMemory = useRemoveMemory();
  const updateMemory = useUpdateMemory();

  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [search, setSearch] = useState("");
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingKey !== null) {
      editInputRef.current?.focus();
    }
  }, [editingKey]);

  const filtered =
    memory?.filter(
      ([k, v]) =>
        k.toLowerCase().includes(search.toLowerCase()) ||
        v.toLowerCase().includes(search.toLowerCase()),
    ) ?? [];

  const handleAdd = async () => {
    if (!newKey.trim() || !newValue.trim()) return;
    try {
      await storeMemory.mutateAsync({
        key: newKey.trim(),
        value: newValue.trim(),
      });
      setNewKey("");
      setNewValue("");
      toast.success("Memory stored");
    } catch {
      toast.error("Failed to store memory");
    }
  };

  const handleRemove = async (key: string) => {
    try {
      await removeMemory.mutateAsync(key);
      toast.success("Memory removed");
    } catch {
      toast.error("Failed to remove memory");
    }
  };

  const handleStartEdit = (key: string, currentValue: string) => {
    setEditingKey(key);
    setEditingValue(currentValue);
  };

  const handleSaveEdit = async () => {
    if (!editingKey || !editingValue.trim()) return;
    try {
      await updateMemory.mutateAsync({
        key: editingKey,
        value: editingValue.trim(),
      });
      setEditingKey(null);
      setEditingValue("");
      toast.success("Memory updated");
    } catch {
      toast.error("Failed to update memory");
    }
  };

  const handleCancelEdit = () => {
    setEditingKey(null);
    setEditingValue("");
  };

  return (
    <div className="flex flex-col h-full p-4 md:p-6 gap-4 overflow-auto">
      {/* Header */}
      <div>
        <h1 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Database className="w-5 h-5 text-cyan" />
          Kira's Memory
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Everything Kira knows and remembers. You can add, edit, or remove
          entries.
        </p>
      </div>

      {/* Add entry */}
      <div
        className="bg-card border border-border rounded-xl p-4 space-y-3"
        data-ocid="memory.add.panel"
      >
        <h2 className="text-sm font-semibold text-foreground">Add Memory</h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            data-ocid="memory.key.input"
            placeholder="Key (e.g. user_job)"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            className="bg-secondary/60 border-border focus:border-accent/50 text-sm"
          />
          <Input
            data-ocid="memory.value.input"
            placeholder="Value"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            className="bg-secondary/60 border-border focus:border-accent/50 text-sm"
          />
          <Button
            data-ocid="memory.add_button"
            onClick={handleAdd}
            disabled={
              !newKey.trim() || !newValue.trim() || storeMemory.isPending
            }
            className="bg-accent text-accent-foreground hover:bg-accent/80 flex-shrink-0"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          data-ocid="memory.search_input"
          type="text"
          placeholder="Search memory..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-secondary/60 border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-accent/50 transition-colors"
        />
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden flex-1">
        <div className="grid grid-cols-[1fr_2fr_auto] gap-0 border-b border-border px-4 py-2.5">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
            Key
          </span>
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
            Value
          </span>
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
            Actions
          </span>
        </div>
        <ScrollArea className="max-h-[500px]">
          {isLoading ? (
            <div className="p-4 space-y-3" data-ocid="memory.loading_state">
              {["sk-0", "sk-1", "sk-2", "sk-3", "sk-4"].map((id) => (
                <div key={id} className="grid grid-cols-[1fr_2fr_auto] gap-4">
                  <Skeleton className="h-4" />
                  <Skeleton className="h-4" />
                  <Skeleton className="w-6 h-4" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center" data-ocid="memory.empty_state">
              <Database className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                {search
                  ? "No entries match your search"
                  : "No memory entries yet. Chat with Kira to build her memory."}
              </p>
            </div>
          ) : (
            <AnimatePresence>
              {filtered.map(([key, value], i) => (
                <motion.div
                  key={key}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  data-ocid={`memory.item.${i + 1}`}
                  className="grid grid-cols-[1fr_2fr_auto] gap-4 items-center px-4 py-3 border-b border-border/50 hover:bg-secondary/40 transition-colors"
                >
                  <span className="text-sm font-mono text-cyan truncate">
                    {key}
                  </span>
                  <div className="min-w-0">
                    {editingKey === key ? (
                      <input
                        ref={editInputRef}
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveEdit();
                          if (e.key === "Escape") handleCancelEdit();
                        }}
                        className="w-full bg-secondary border border-accent/50 rounded px-2 py-1 text-sm text-foreground focus:outline-none"
                      />
                    ) : (
                      <span className="text-sm text-foreground truncate block">
                        {value}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {editingKey === key ? (
                      <>
                        <button
                          type="button"
                          onClick={handleSaveEdit}
                          disabled={updateMemory.isPending}
                          className="p-1 rounded text-success hover:bg-success/10 transition-colors"
                          aria-label="Save"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="p-1 rounded text-muted-foreground hover:text-foreground transition-colors"
                          aria-label="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          data-ocid={`memory.edit_button.${i + 1}`}
                          onClick={() => handleStartEdit(key, value)}
                          className="p-1 rounded text-muted-foreground hover:text-cyan transition-colors"
                          aria-label={`Edit ${key}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`memory.delete_button.${i + 1}`}
                          onClick={() => handleRemove(key)}
                          disabled={removeMemory.isPending}
                          className="p-1 rounded text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50"
                          aria-label={`Remove ${key}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </ScrollArea>
      </div>
    </div>
  );
};
