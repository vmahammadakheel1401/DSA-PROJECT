import { useState, FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  RotateCcw,
  Terminal,
  Undo2,
  Redo2,
  Eye,
  Plus,
} from 'lucide-react';
import { C_SOURCE_CODE, VIVA_ITEMS } from './data/cSource';
import { README_MARKDOWN } from './data/readmeContent';
import { StackVisualizer } from './components/StackVisualizer';
import { CliTerminal, LogEntry } from './components/CliTerminal';

type ActiveTab = 'simulator' | 'source' | 'viva' | 'readme';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('simulator');

  // Core Two-Stack Editor State (mirrors C++ main() variables)
  const [maxCapacity, setMaxCapacity] = useState<number>(6);
  const [documentText, setDocumentText] = useState<string>('');
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);

  // Form inputs & feedback
  const [textInput, setTextInput] = useState<string>('');
  const [menuInput, setMenuInput] = useState<string>('');
  const [statusBanner, setStatusBanner] = useState<{
    type: 'ok' | 'warning' | 'error' | 'info';
    message: string;
  } | null>(null);

  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 1,
      kind: 'info',
      text: 'Ready. Use Option 1 to append text, Option 2 to Undo, Option 3 to Redo, or Option 4 to print debug info.',
    },
  ]);
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedReadme, setCopiedReadme] = useState<boolean>(false);

  const appendLog = (kind: LogEntry['kind'], text: string) => {
    setLogs((prev) => [...prev, { id: Date.now() + Math.random(), kind, text }]);
  };

  // Option 1: Type / Append Text
  const handleTypeText = (rawText: string) => {
    if (rawText.length === 0) {
      const msg = '[Info] Empty input ignored. Document state unchanged.';
      appendLog('info', msg);
      setStatusBanner({
        type: 'info',
        message: 'Empty input ignored. Document state and stacks remain unchanged.',
      });
      return;
    }

    if (undoStack.length >= maxCapacity) {
      const msg = `[Error] Stack Overflow! UndoStack is full (${maxCapacity}/${maxCapacity}). Undo or restart before typing more.`;
      appendLog('error', msg);
      setStatusBanner({
        type: 'error',
        message: `Stack Overflow: UndoStack is full (${maxCapacity}/${maxCapacity}). Undo or reset before typing more.`,
      });
      return;
    }

    // 1. Push action onto UndoStack
    setUndoStack((prev) => [...prev, rawText]);

    // 2. Append to active document
    setDocumentText((prev) => prev + rawText);

    // 3. Clear RedoStack on new branching edit
    if (redoStack.length > 0) {
      setRedoStack([]);
      appendLog('history', '[History] New edit detected: RedoStack cleared.');
    }

    appendLog('ok', `[OK] Appended "${rawText}" to document.`);
    setStatusBanner({
      type: 'ok',
      message:
        redoStack.length > 0
          ? `Pushed "${rawText}" onto UndoStack and cleared RedoStack.`
          : `Pushed "${rawText}" onto UndoStack.`,
    });
    setTextInput('');
  };

  // Option 2: Undo Last Action
  const handleUndo = () => {
    if (undoStack.length === 0) {
      const msg = '[Warning] Nothing to undo / Stack Underflow.';
      appendLog('warning', msg);
      setStatusBanner({
        type: 'warning',
        message: 'Nothing to undo / Stack Underflow (UndoStack is empty).',
      });
      return;
    }

    const lastAction = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, lastAction]);
    setDocumentText((prev) =>
      prev.length >= lastAction.length
        ? prev.slice(0, prev.length - lastAction.length)
        : ''
    );

    appendLog('ok', `[Undo] Reverted "${lastAction}".`);
    setStatusBanner({
      type: 'ok',
      message: `Popped "${lastAction}" from UndoStack and pushed onto RedoStack.`,
    });
  };

  // Option 3: Redo Last Action
  const handleRedo = () => {
    if (redoStack.length === 0) {
      const msg = '[Warning] Nothing to redo / Stack Underflow.';
      appendLog('warning', msg);
      setStatusBanner({
        type: 'warning',
        message: 'Nothing to redo / Stack Underflow (RedoStack is empty).',
      });
      return;
    }

    const redoAction = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, redoAction]);
    setDocumentText((prev) => prev + redoAction);

    appendLog('ok', `[Redo] Re-applied "${redoAction}".`);
    setStatusBanner({
      type: 'ok',
      message: `Popped "${redoAction}" from RedoStack and pushed back onto UndoStack.`,
    });
  };

  // Option 4: View Current Text & Stack Debug Info
  const handleViewDebug = () => {
    const formatStack = (name: string, stack: string[]) => {
      const topIdx = stack.length - 1;
      const header = `${name} [Size: ${stack.length}/${maxCapacity}, top=${topIdx}, isEmpty=${stack.length === 0}, isFull=${stack.length >= maxCapacity}]`;
      if (stack.length === 0) {
        return `${header}\n   (empty)`;
      }
      const lines = [header, '   Top of Stack ->'];
      for (let i = topIdx; i >= 0; i--) {
        lines.push(`   [${i}] "${stack[i]}"${i === topIdx ? '  <-- TOP (peek)' : ''}`);
      }
      return lines.join('\n');
    };

    const dump = [
      '================ DOCUMENT STATE ================',
      `Active Text: "${documentText}"`,
      `Length     : ${documentText.length} characters`,
      '------------------------------------------------',
      formatStack('UndoStack', undoStack),
      '------------------------------------------------',
      formatStack('RedoStack', redoStack),
      '================================================',
    ].join('\n');

    appendLog('debug', dump);
    setStatusBanner({
      type: 'info',
      message: 'Printed current document buffer and stack debug snapshot to CLI console.',
    });
  };

  // Option 5: Exit / Reset Session
  const handleReset = () => {
    setDocumentText('');
    setUndoStack([]);
    setRedoStack([]);
    setTextInput('');
    setMenuInput('');
    setLogs([
      {
        id: Date.now(),
        kind: 'info',
        text: 'Exiting Text Editor. Goodbye! (Session reset for new run)',
      },
    ]);
    setStatusBanner({
      type: 'info',
      message: 'Session exited and reset to initial empty state.',
    });
  };

  const handleCapacityChange = (newMax: number) => {
    if (newMax < undoStack.length || newMax < redoStack.length) {
      setStatusBanner({
        type: 'warning',
        message: `Cannot lower MAX to ${newMax} while stack holds ${Math.max(undoStack.length, redoStack.length)} items. Reset or undo first.`,
      });
      return;
    }
    setMaxCapacity(newMax);
    appendLog('info', `[Config] Stack capacity MAX updated to ${newMax}.`);
    setStatusBanner({
      type: 'info',
      message: `Stack capacity MAX set to ${newMax}.`,
    });
  };

  const handleMenuCommandSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = menuInput.trim();
    setMenuInput('');

    if (!/^[0-9]+$/.test(trimmed)) {
      appendLog('error', `[Invalid Input] "${trimmed || '(empty)'}" is not a valid option (1-5).`);
      setStatusBanner({
        type: 'error',
        message: `Invalid menu selection "${trimmed || '(empty)'}". Enter a number between 1 and 5.`,
      });
      return;
    }

    const choice = Number(trimmed);
    if (choice === 1) {
      handleTypeText(textInput);
    } else if (choice === 2) {
      handleUndo();
    } else if (choice === 3) {
      handleRedo();
    } else if (choice === 4) {
      handleViewDebug();
    } else if (choice === 5) {
      handleReset();
    } else {
      appendLog('error', `[Invalid Input] Option ${choice} out of range. Please enter 1-5.`);
      setStatusBanner({
        type: 'error',
        message: `Invalid menu selection (${choice}). Valid options are 1 through 5.`,
      });
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(C_SOURCE_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadC = () => {
    const blob = new Blob([C_SOURCE_CODE], { type: 'text/x-csrc;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'text_editor.c';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyReadme = async () => {
    try {
      await navigator.clipboard.writeText(README_MARKDOWN);
      setCopiedReadme(true);
      setTimeout(() => setCopiedReadme(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadReadme = () => {
    const blob = new Blob([README_MARKDOWN], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'README.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const bannerClasses = (type: 'ok' | 'warning' | 'error' | 'info') => {
    switch (type) {
      case 'ok':
        return 'bg-emerald-50 border-emerald-200 text-emerald-900';
      case 'warning':
        return 'bg-amber-50 border-amber-200 text-amber-900';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-900';
      default:
        return 'bg-sky-50 border-sky-200 text-sky-900';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: Brand wordmark — 3 clean nav links — 1 primary CTA */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('simulator');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Two-Stack Editor
          </a>

          <nav className="flex items-center gap-6 text-sm font-medium" aria-label="Primary">
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                activeTab === 'simulator'
                  ? 'text-sky-700 border-b-2 border-sky-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Simulator
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('source')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                activeTab === 'source'
                  ? 'text-sky-700 border-b-2 border-sky-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              C Source
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('viva')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                activeTab === 'viva'
                  ? 'text-sky-700 border-b-2 border-sky-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Viva Guide
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('readme')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                activeTab === 'readme'
                  ? 'text-sky-700 border-b-2 border-sky-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              README
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadC}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download .c
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-8">
        {/* Page Heading */}
        <div className="mb-8">
          <p className="text-xs text-slate-500 mb-2">
            Data Structures &amp; Algorithms Capstone · Pure C Custom Array-Based Stack · No External Containers
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance max-w-3xl">
            Menu-Driven CLI Text Editor with UndoStack &amp; RedoStack
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl leading-relaxed">
            Test every push, pop, peek, underflow, overflow, and branching-edit history reset in real time, then download the standalone <code className="text-slate-900 font-medium">text_editor.c</code> file for your viva and submission.
          </p>
        </div>

        {/* TAB 1: INTERACTIVE SIMULATOR */}
        {activeTab === 'simulator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Zone (60%): Document Buffer, Two-Stack Visualizer, CLI Output */}
            <div className="lg:col-span-7 space-y-6">
              {/* Active Document State */}
              <section className="bg-white border border-slate-200 rounded-lg p-5">
                <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-slate-100">
                  <h2 className="text-base font-semibold text-slate-900">Active Document Buffer</h2>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {documentText.length} characters · {undoStack.length} recorded edits
                  </span>
                </div>
                <div className="mt-4 min-h-[76px] p-4 rounded-md bg-slate-50 border border-slate-200 font-mono text-sm text-slate-900 break-words whitespace-pre-wrap">
                  {documentText.length > 0 ? (
                    <span>
                      {documentText}
                      <span
                        className="inline-block w-2 h-4 bg-sky-600 align-middle ml-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">
                      (empty document — type text in Option 1 to push onto UndoStack)
                    </span>
                  )}
                </div>
              </section>

              {/* Two-Stack Memory Array Visualizers */}
              <section aria-label="Array-Based Stack Memory Visualizers">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StackVisualizer
                    name="UndoStack"
                    items={undoStack}
                    maxCapacity={maxCapacity}
                    accent="cobalt"
                    subtitle="Stores applied edits (LIFO)"
                  />
                  <StackVisualizer
                    name="RedoStack"
                    items={redoStack}
                    maxCapacity={maxCapacity}
                    accent="emerald"
                    subtitle="Stores undone edits; clears on new edit"
                  />
                </div>
              </section>

              {/* CLI Terminal Console */}
              <CliTerminal
                logs={logs}
                documentText={documentText}
                maxCapacity={maxCapacity}
              />
            </div>

            {/* Right Zone (40%): Menu Controls & Edge-Case Testing */}
            <aside className="lg:col-span-5 space-y-6">
              <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
                <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
                  <h2 className="text-base font-semibold text-slate-900">Program Menu (Options 1–5)</h2>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    MAX = {maxCapacity}
                  </span>
                </div>

                {/* Status Feedback Banner (Dual-coded: icon + text) */}
                {statusBanner && (
                  <div
                    role="status"
                    className={`p-3 rounded-md border text-xs flex items-start gap-2.5 ${bannerClasses(statusBanner.type)}`}
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="leading-relaxed">{statusBanner.message}</span>
                  </div>
                )}

                {/* Option 1: Type / Append Text */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleTypeText(textInput);
                  }}
                  className="space-y-2.5"
                >
                  <label
                    htmlFor="append-text-input"
                    className="block text-sm font-medium text-slate-800"
                  >
                    1. Type / Append Text
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="append-text-input"
                      type="text"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="e.g. Hello or  World"
                      className="flex-1 min-w-0 px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      Append
                    </button>
                  </div>
                  <p className="text-xs text-slate-500">
                    Pushes to <code className="text-slate-700">UndoStack</code> and clears{' '}
                    <code className="text-slate-700">RedoStack</code> if non-empty. Submit blank to test empty-input handling.
                  </p>
                </form>

                {/* Options 2, 3, 4, 5 Action Buttons */}
                <div className="pt-2 border-t border-slate-100 space-y-2.5">
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Undo2 className="w-4 h-4 text-sky-700" aria-hidden="true" />
                      2. Undo Last Action
                    </span>
                    <span className="text-xs font-mono text-slate-500">Ctrl+Z</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRedo}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Redo2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                      3. Redo Last Action
                    </span>
                    <span className="text-xs font-mono text-slate-500">Ctrl+Y</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleViewDebug}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Eye className="w-4 h-4 text-slate-600" aria-hidden="true" />
                      4. View Current Text &amp; Stack Debug Info
                    </span>
                    <span className="text-xs font-mono text-slate-500">peek()</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-md transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <RotateCcw className="w-4 h-4 text-slate-500" aria-hidden="true" />
                      5. Exit / Reset Session
                    </span>
                    <span className="text-xs font-mono text-slate-500">clear()</span>
                  </button>
                </div>

                {/* Direct CLI Choice Tester */}
                <form
                  onSubmit={handleMenuCommandSubmit}
                  className="pt-4 border-t border-slate-100 space-y-2"
                >
                  <label
                    htmlFor="menu-choice-input"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Test Raw Menu Input (e.g. 2, 3, 4, or invalid &quot;abc&quot; / &quot;9&quot;)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="menu-choice-input"
                      type="text"
                      value={menuInput}
                      onChange={(e) => setMenuInput(e.target.value)}
                      placeholder="Enter choice (1-5)"
                      className="flex-1 min-w-0 px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                      Run Choice
                    </button>
                  </div>
                </form>

                {/* MAX Capacity Selector */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-xs font-medium text-slate-800">
                      Stack Capacity (MAX)
                    </span>
                    <span className="text-xs text-slate-500">
                      Lower to test Stack Overflow quickly
                    </span>
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
                    {[4, 6, 8, 10].map((cap) => (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => handleCapacityChange(cap)}
                        className={`px-2.5 py-1 text-xs font-mono rounded transition-colors cursor-pointer tabular-nums ${
                          maxCapacity === cap
                            ? 'bg-white text-slate-900 font-semibold shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {cap}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            </aside>
          </div>
        )}

        {/* TAB 2: C SOURCE CODE */}
        {activeTab === 'source' && (
          <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900 font-mono">
                  text_editor.c
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Compile with: <code className="text-slate-800">gcc -std=c11 -Wall text_editor.c -o text_editor</code>
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy Code
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadC}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-md transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Download .c
                </button>
              </div>
            </div>

            <div className="bg-slate-950 text-slate-100 p-6 overflow-x-auto">
              <pre className="font-mono text-xs sm:text-[13px] leading-relaxed">
                <code>{C_SOURCE_CODE}</code>
              </pre>
            </div>
          </section>
        )}

        {/* TAB 3: VIVA STUDY GUIDE */}
        {activeTab === 'viva' && (
          <section className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Core C Stack Functions &amp; Complexity Summary
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Every stack function takes a <code className="font-mono text-slate-900">Stack *s</code> pointer and operates strictly at <code className="font-mono text-slate-900">s-&gt;top</code>, guaranteeing constant-time performance without shifting elements.
              </p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 pr-4 font-medium">Function</th>
                      <th className="py-2.5 pr-4 font-medium">Logic</th>
                      <th className="py-2.5 pr-4 font-medium">Boundary Guard</th>
                      <th className="py-2.5 font-medium">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-xs">
                    <tr>
                      <td className="py-2.5 pr-4 text-sky-700 font-semibold">push(s, action)</td>
                      <td className="py-2.5 pr-4 font-sans text-slate-700">Increment <code>s-&gt;top</code>, copy string into <code>s-&gt;items[s-&gt;top]</code></td>
                      <td className="py-2.5 pr-4 text-slate-600">if (isFull(s)) warn Overflow</td>
                      <td className="py-2.5 text-slate-900 tabular-nums">O(1)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-sky-700 font-semibold">pop(s, outAction)</td>
                      <td className="py-2.5 pr-4 font-sans text-slate-700">Copy <code>s-&gt;items[s-&gt;top]</code>, decrement <code>s-&gt;top</code></td>
                      <td className="py-2.5 pr-4 text-slate-600">if (isEmpty(s)) warn Underflow</td>
                      <td className="py-2.5 text-slate-900 tabular-nums">O(1)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-sky-700 font-semibold">peek(s)</td>
                      <td className="py-2.5 pr-4 font-sans text-slate-700">Return <code>s-&gt;items[s-&gt;top]</code> without changing <code>s-&gt;top</code></td>
                      <td className="py-2.5 pr-4 text-slate-600">if (isEmpty(s)) return &quot;&quot;</td>
                      <td className="py-2.5 text-slate-900 tabular-nums">O(1)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-sky-700 font-semibold">isEmpty(s)</td>
                      <td className="py-2.5 pr-4 font-sans text-slate-700">Return <code>s-&gt;top == -1</code></td>
                      <td className="py-2.5 pr-4 text-slate-600">Prevents Underflow</td>
                      <td className="py-2.5 text-slate-900 tabular-nums">O(1)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-sky-700 font-semibold">isFull(s)</td>
                      <td className="py-2.5 pr-4 font-sans text-slate-700">Return <code>s-&gt;top == MAX - 1</code></td>
                      <td className="py-2.5 pr-4 text-slate-600">Prevents Overflow</td>
                      <td className="py-2.5 text-slate-900 tabular-nums">O(1)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-sky-700 font-semibold">clearStack(s)</td>
                      <td className="py-2.5 pr-4 font-sans text-slate-700">Reset <code>s-&gt;top = -1</code> on new branching edit</td>
                      <td className="py-2.5 pr-4 text-slate-600">Called on &amp;RedoStack</td>
                      <td className="py-2.5 text-slate-900 tabular-nums">O(1)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {VIVA_ITEMS.map((item, idx) => (
                <article
                  key={idx}
                  className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs font-mono text-slate-500 mb-1.5">
                      Question 0{idx + 1} · {item.complexity}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 leading-snug">
                      {item.question}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: GITHUB README */}
        {activeTab === 'readme' && (
          <section className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-slate-900">
                10-Mark Evaluation Rubric Coverage
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                The <code className="font-mono text-slate-900">README.md</code> at the repository root is structured directly around all five grading criteria.
              </p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 pr-4 font-medium">Evaluation Criterion</th>
                      <th className="py-2.5 pr-4 font-medium">Marks</th>
                      <th className="py-2.5 font-medium">Covered In Repo &amp; README</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    <tr>
                      <td className="py-2.5 pr-4 text-slate-900 font-medium">Data structure and its operations implemented correctly</td>
                      <td className="py-2.5 pr-4 font-mono text-emerald-700 font-semibold tabular-nums">3</td>
                      <td className="py-2.5 text-slate-600">Custom C <code>struct Stack</code> with <code>push</code>, <code>pop</code>, <code>peek</code>, <code>isEmpty</code>, <code>isFull</code>, <code>clearStack</code></td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-slate-900 font-medium">Real-life fit and justification, with complexity</td>
                      <td className="py-2.5 pr-4 font-mono text-emerald-700 font-semibold tabular-nums">2</td>
                      <td className="py-2.5 text-slate-600">Editor timeline model + full O(1) time &amp; O(MAX × TEXT_LEN) space table</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-slate-900 font-medium">PPT presentation and working live demo</td>
                      <td className="py-2.5 pr-4 font-mono text-emerald-700 font-semibold tabular-nums">2</td>
                      <td className="py-2.5 text-slate-600">Working C CLI binary + interactive Web Simulator showing stack slots &amp; <code>top</code></td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-slate-900 font-medium">Viva — each member explains the code</td>
                      <td className="py-2.5 pr-4 font-mono text-emerald-700 font-semibold tabular-nums">2</td>
                      <td className="py-2.5 text-slate-600">Line-by-line walkthrough points &amp; Viva Guide Q&amp;A</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-slate-900 font-medium">GitHub repo, README and AI log</td>
                      <td className="py-2.5 pr-4 font-mono text-emerald-700 font-semibold tabular-nums">1</td>
                      <td className="py-2.5 text-slate-600">Structured <code>README.md</code> including complete AI Usage Log table</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 font-mono">README.md</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Saved in repository root and ready to push to GitHub
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopyReadme}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                  >
                    {copiedReadme ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        Copy README
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadReadme}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-md transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Download README.md
                  </button>
                </div>
              </div>

              <div className="bg-slate-950 text-slate-100 p-6 overflow-x-auto">
                <pre className="font-mono text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap">
                  <code>{README_MARKDOWN}</code>
                </pre>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
