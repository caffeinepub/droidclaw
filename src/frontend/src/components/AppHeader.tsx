import type { FC } from "react";

type View = "chat" | "memory";

interface AppHeaderProps {
  activeView: View;
  onViewChange: (view: View) => void;
}

export const AppHeader: FC<AppHeaderProps> = ({ activeView, onViewChange }) => {
  const navItems: { label: string; view: View }[] = [
    { label: "Chat", view: "chat" },
    { label: "Memory", view: "memory" },
  ];

  return (
    <header className="flex items-center justify-between px-5 py-3 border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent/10 border border-accent/30">
          <span className="text-cyan font-bold text-base leading-none">
            &gt;
          </span>
        </div>
        <span className="font-semibold text-[15px] tracking-tight text-foreground">
          Kira <span className="text-cyan">AI</span>
        </span>
      </div>

      {/* Nav */}
      <nav
        className="hidden md:flex items-center gap-1"
        aria-label="Main navigation"
      >
        {navItems.map(({ label, view }) => (
          <button
            type="button"
            key={view}
            data-ocid={`nav.${view}.link`}
            onClick={() => onViewChange(view)}
            className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeView === view
                ? "bg-accent/10 text-cyan border border-accent/20"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Status cluster */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          <span className="text-success font-medium">Online</span>
          <span className="text-border">|</span>
          <span>Kira</span>
        </div>
        <div className="flex items-center gap-2 bg-secondary/60 border border-border rounded-lg px-2.5 py-1.5">
          <div className="w-6 h-6 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center">
            <span className="text-[9px] font-bold text-cyan">K</span>
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-semibold text-foreground leading-none">
              Kira
            </div>
            <div className="text-[10px] text-success leading-none mt-0.5">
              Active
            </div>
          </div>
        </div>

        {/* Mobile nav */}
        <div className="flex md:hidden gap-1">
          {navItems.map(({ label, view }) => (
            <button
              type="button"
              key={view}
              data-ocid={`mobile.nav.${view}.link`}
              onClick={() => onViewChange(view)}
              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                activeView === view ? "text-cyan" : "text-muted-foreground"
              }`}
            >
              {label.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
