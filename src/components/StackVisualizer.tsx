import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StackVisualizerProps {
  name: string;
  items: string[];
  maxCapacity: number;
  accent: 'cobalt' | 'emerald';
  subtitle: string;
}

export function StackVisualizer({
  name,
  items,
  maxCapacity,
  accent,
  subtitle,
}: StackVisualizerProps) {
  const topIndex = items.length - 1;
  const isEmpty = items.length === 0;
  const isFull = items.length >= maxCapacity;

  // Build fixed array slots from top (MAX - 1) down to 0
  const slots = Array.from({ length: maxCapacity }, (_, idx) => maxCapacity - 1 - idx);

  const activeSlotStyle =
    accent === 'cobalt'
      ? 'bg-sky-50 border-sky-300 text-slate-900'
      : 'bg-emerald-50 border-emerald-300 text-slate-900';

  const topSlotStyle =
    accent === 'cobalt'
      ? 'bg-sky-100 border-sky-600 text-slate-950 font-semibold'
      : 'bg-emerald-100 border-emerald-600 text-slate-950 font-semibold';

  const topLabelColor = accent === 'cobalt' ? 'text-sky-700' : 'text-emerald-700';

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col">
      <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 font-mono">{name}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <span className="text-xs font-mono text-slate-600 tabular-nums shrink-0">
          {items.length}/{maxCapacity}
        </span>
      </div>

      {/* Explicit boolean flags */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5 text-xs font-mono border-b border-slate-100 text-slate-600 tabular-nums">
        <span>
          top = <strong className="text-slate-900">{topIndex}</strong>
        </span>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <span>
          isEmpty ={' '}
          <strong className={isEmpty ? 'text-amber-700' : 'text-slate-900'}>
            {isEmpty ? 'true' : 'false'}
          </strong>
        </span>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <span className="inline-flex items-center gap-1">
          isFull ={' '}
          <strong className={isFull ? 'text-red-600' : 'text-slate-900'}>
            {isFull ? 'true' : 'false'}
          </strong>
          {isFull && (
            <span className="inline-flex items-center gap-0.5 text-red-600 font-sans font-medium">
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              MAX
            </span>
          )}
        </span>
      </div>

      {/* Array slots rendered from MAX-1 down to 0 */}
      <div className="mt-3 space-y-1.5" role="list" aria-label={`${name} memory slots`}>
        {slots.map((slotIndex) => {
          const hasValue = slotIndex <= topIndex;
          const isTop = slotIndex === topIndex;
          const value = hasValue ? items[slotIndex] : null;

          return (
            <div
              key={slotIndex}
              role="listitem"
              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border text-xs font-mono transition-colors duration-150 ${
                isTop
                  ? topSlotStyle
                  : hasValue
                    ? activeSlotStyle
                    : 'bg-slate-50/70 border-slate-200/80 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-[11px] text-slate-400 w-7 shrink-0 tabular-nums">
                  [{slotIndex}]
                </span>
                <AnimatePresence mode="popLayout" initial={false}>
                  {hasValue ? (
                    <motion.span
                      key={`${slotIndex}-${value}`}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.15 }}
                      className="truncate text-slate-900"
                      title={value ?? ''}
                    >
                      &quot;{value}&quot;
                    </motion.span>
                  ) : (
                    <span className="text-slate-400 italic">unused</span>
                  )}
                </AnimatePresence>
              </div>

              {isTop && (
                <span className={`text-[11px] font-medium shrink-0 ${topLabelColor}`}>
                  &lt;-- TOP (peek)
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Peek summary line */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
        <span className="font-mono">peek():</span>
        {isEmpty ? (
          <span className="font-mono text-slate-400">&quot;&quot; (empty)</span>
        ) : (
          <span className="font-mono text-slate-900 font-medium inline-flex items-center gap-1 truncate max-w-[180px]">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
            <span className="truncate">&quot;{items[topIndex]}&quot;</span>
          </span>
        )}
      </div>
    </div>
  );
}
