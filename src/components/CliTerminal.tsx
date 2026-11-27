import { useEffect, useRef } from 'react';

export interface LogEntry {
  id: number;
  kind: 'info' | 'ok' | 'warning' | 'error' | 'history' | 'debug';
  text: string;
}

interface CliTerminalProps {
  logs: LogEntry[];
  documentText: string;
  maxCapacity: number;
}

export function CliTerminal({ logs, documentText, maxCapacity }: CliTerminalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const kindColor = (kind: LogEntry['kind']) => {
    switch (kind) {
      case 'ok':
        return 'text-emerald-400';
      case 'warning':
        return 'text-amber-300';
      case 'error':
        return 'text-red-400';
      case 'history':
        return 'text-sky-300';
      case 'debug':
        return 'text-slate-200';
      default:
        return 'text-slate-400';
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 rounded-lg border border-slate-800 overflow-hidden flex flex-col">
      <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-4">
        <span className="text-xs font-mono font-medium text-slate-200">
          CLI Output Console (gcc text_editor.c)
        </span>
        <span className="text-xs font-mono text-slate-400 tabular-nums">
          MAX = {maxCapacity} · Document = {documentText.length} chars
        </span>
      </div>

      <div
        ref={scrollRef}
        className="p-4 font-mono text-xs leading-relaxed h-64 overflow-y-auto space-y-1.5"
        aria-live="polite"
      >
        <div className="text-slate-400 pb-2 border-b border-slate-800/80">
          ====================================================
          <br />
          CLI Text Editor (Custom Two-Stack Undo / Redo)
          <br />
          Max History Capacity (MAX): {maxCapacity} actions
          <br />
          ====================================================
        </div>

        {logs.map((entry) => (
          <pre
            key={entry.id}
            className={`whitespace-pre-wrap break-words font-mono ${kindColor(entry.kind)}`}
          >
            {entry.text}
          </pre>
        ))}
      </div>
    </div>
  );
}
