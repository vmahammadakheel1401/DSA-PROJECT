# CLI Text Editor Using Two Custom Stacks (Pure C)

A standalone, menu-driven CLI text editor written in **pure C** that implements **Undo** (`Ctrl+Z`) and **Redo** (`Ctrl+Y`) using two custom array-based stacks (`UndoStack` and `RedoStack`), paired with an interactive web-based stack visualizer and viva study workbench.

> Built to satisfy all criteria of the **DSA Capstone Evaluation Rubric (10 Marks)**: custom data structure implementation without external container libraries, real-life justification & complexity analysis, working live demo, viva readiness, and GitHub documentation with AI usage log.

---

## Table of Contents

- [1. Real-Life Fit & Why Two Stacks?](#1-real-life-fit--why-two-stacks)
- [2. Data Structure & Implemented Operations](#2-data-structure--implemented-operations)
- [3. Time & Space Complexity Analysis](#3-time--space-complexity-analysis)
- [4. Edge Cases Handled](#4-edge-cases-handled)
- [5. How to Compile & Run (C CLI Program)](#5-how-to-compile--run-c-cli-program)
- [6. Interactive Live Demo (Web Visualizer)](#6-interactive-live-demo-web-visualizer)
- [7. Viva Code Walkthrough (For Team Members)](#7-viva-code-walkthrough-for-team-members)
- [8. Project Structure](#8-project-structure)
- [9. AI Usage Log](#9-ai-usage-log)

---

## 1. Real-Life Fit & Why Two Stacks?

Every modern text editor (VS Code, Microsoft Word, Google Docs, Notepad++) and creative tool relies on **Last-In, First-Out (LIFO)** history tracking:

- **Typing / Appending Text**: Pushes each new edit onto `UndoStack`. Any previously undone edits in `RedoStack` are cleared because a new edit creates a new timeline branch.
- **Undo (`Ctrl+Z`)**: Pops the most recent action from `UndoStack`, pushes it onto `RedoStack`, and reverts the document state.
- **Redo (`Ctrl+Y`)**: Pops the most recently undone action from `RedoStack`, pushes it back onto `UndoStack`, and re-applies the text to the document.

Using two separate stacks avoids scanning or shifting elements in an array—every state transition happens strictly at `top` in **O(1)** time.

---

## 2. Data Structure & Implemented Operations

Implemented from scratch in [`c/text_editor.c`](c/text_editor.c) using a fixed-size C `struct` (no STL or third-party container libraries):

```c
typedef struct {
    char items[MAX][TEXT_LEN]; // Fixed-size 2D array holding text actions
    int top;                   // Index of top element (-1 when empty)
    char name[20];             // Stack identifier ("UndoStack" / "RedoStack")
} Stack;
```

| Function | Signature | Purpose |
| :--- | :--- | :--- |
| **Initialize** | `void initStack(Stack *s, const char *name)` | Sets `s->top = -1` and assigns stack label |
| **Empty Check** | `bool isEmpty(const Stack *s)` | Returns `true` when `s->top == -1` |
| **Full Check** | `bool isFull(const Stack *s)` | Returns `true` when `s->top == MAX - 1` |
| **Current Size** | `int size(const Stack *s)` | Returns `s->top + 1` |
| **Push** | `bool push(Stack *s, const char *action)` | Checks `isFull(s)`, increments `s->top`, copies `action` |
| **Pop** | `bool pop(Stack *s, char *outAction)` | Checks `isEmpty(s)`, copies top item, decrements `s->top` |
| **Peek** | `const char* peek(const Stack *s)` | Returns `s->items[s->top]` without modifying `top` |
| **Clear History** | `void clearStack(Stack *s)` | Resets `s->top = -1` on branching edits |
| **Debug View** | `void displayDebug(const Stack *s)` | Prints stack size, `top`, flags, and elements top-to-bottom |

---

## 3. Time & Space Complexity Analysis

Let `MAX` be the maximum stack capacity (`10`), `TEXT_LEN` be the max length per action (`100`), and `L` be the length of an individual text string.

| Operation | Time Complexity | Space Complexity | Explanation |
| :--- | :--- | :--- | :--- |
| `initStack` | **O(1)** | O(1) | Sets `top = -1` and copies fixed label |
| `isEmpty` / `isFull` / `size` | **O(1)** | O(1) | Single integer comparison or arithmetic |
| `peek` | **O(1)** | O(1) | Direct array index `s->items[s->top]` |
| `push` | **O(L)** (O(1) bounded by `TEXT_LEN`) | O(1) auxiliary | Copies string at `s->items[++s->top]` |
| `pop` | **O(L)** (O(1) bounded by `TEXT_LEN`) | O(1) auxiliary | Copies top string and decrements `s->top` |
| `clearStack` | **O(1)** | O(1) | Logical reset via `s->top = -1` (no loop required) |
| **Total Stack Memory** | — | **O(MAX × TEXT_LEN)** | Fixed static allocation for `UndoStack` and `RedoStack` |

---

## 4. Edge Cases Handled

1. **Stack Underflow Prevention**: Calling Undo when `UndoStack` is empty or Redo when `RedoStack` is empty triggers `isEmpty()` and prints `[Warning] Nothing to undo / Stack Underflow` or `[Warning] Nothing to redo / Stack Underflow`.
2. **Stack Overflow Prevention**: Typing when `UndoStack` reaches `MAX` triggers `isFull()` before modifying the document and prints `[Error] Stack Overflow!`.
3. **Branching Edit History Reset**: Typing new text while `RedoStack` is non-empty calls `clearStack(&RedoStack)` so stale future edits cannot be re-applied over the new branch.
4. **Empty Text Input**: Pressing Enter without typing any characters in Option 1 is ignored cleanly without pushing a no-op or clearing `RedoStack`.
5. **Invalid Menu Input**: Non-numeric strings (e.g., `abc`) or out-of-range numbers (e.g., `9`) are rejected cleanly via `readMenuChoice()` using `fgets()`—avoiding `scanf()` infinite input loops.

---

## 5. How to Compile & Run (C CLI Program)

### Compile & Execute

```bash
gcc -std=c11 -Wall -Wextra c/text_editor.c -o text_editor
./text_editor
```

### Menu Interface

```text
--- MENU ---
1. Type / Append Text
2. Undo Last Action
3. Redo Last Action
4. View Current Text & Stack Debug Info
5. Exit
Enter choice (1-5):
```

### Sample Run Trace

```text
Enter choice (1-5): 1
Enter text to append: Hello
[OK] Appended "Hello" to document.

Enter choice (1-5): 1
Enter text to append:  World
[OK] Appended " World" to document.

Enter choice (1-5): 2
[Undo] Reverted " World".

Enter choice (1-5): 1
Enter text to append:  C
[History] New edit detected: RedoStack cleared.
[OK] Appended " C" to document.

Enter choice (1-5): 3
[Warning] Nothing to redo / Stack Underflow.
```

---

## 6. Interactive Live Demo (Web Visualizer)

This repository also includes an interactive React + Vite visual simulator so evaluators can watch `UndoStack` and `RedoStack` array slots, `top` pointers, and `isEmpty`/`isFull` flags update live alongside the CLI console output.

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser, or deploy directly to Vercel (`npm run build` outputs to `dist/`).

---

## 7. Viva Code Walkthrough (For Team Members)

- **Why `top = -1` initially?** C arrays start at index `0`, so `-1` clearly indicates an empty stack (`size = top + 1 = 0`).
- **Why pass `Stack *s` instead of `Stack s`?** C passes structs by value; passing a pointer (`&UndoStack`) allows `push()`, `pop()`, and `initStack()` to update the original `top` and `items` fields.
- **How does Undo remove text from `document`?** By setting `document[docLen - actLen] = '\0'`, which places the C null-terminator back where the string ended before the last append.
- **Why does `clearStack()` run in O(1)?** Resetting `s->top = -1` logically empties the array immediately; future `push()` calls safely overwrite old slots.

---

## 8. Project Structure

```text
.
├── c/
│   └── text_editor.c          # Standalone pure C CLI program (submission file)
├── src/
│   ├── App.tsx                # Interactive Two-Stack Simulator, C Source & Viva UI
│   ├── components/
│   │   ├── CliTerminal.tsx    # Simulated CLI terminal output console
│   │   └── StackVisualizer.tsx# Live array-slot & top-pointer stack visualizer
│   └── data/
│       └── cSource.ts         # Embedded C source code and viva Q&A dataset
├── index.html
├── package.json
└── README.md
```

---

## 9. AI Usage Log

| Step | Prompt / Task | Outcome & Verification |
| :--- | :--- | :--- |
| 1 | Implement custom array-based `Stack` (`UndoStack` & `RedoStack`) in pure C with menu loop & edge-case guards | Generated `c/text_editor.c` using `struct Stack`, `push`, `pop`, `peek`, `isEmpty`, `isFull`, `clearStack`, and line-safe `fgets` parsing; compiled and tested with `gcc -std=c11 -Wall -Wextra -Werror` across underflow, overflow, empty input, invalid menu, and branching edit cases |
| 2 | Build interactive web visualizer for live Capstone demo & PPT walkthrough | Created React + Tailwind visualizer showing real-time stack slots, `top` index, C source download, and viva guide |
| 3 | Fix Vercel deployment dependency conflict (`vite@8.4.0` vs `esbuild@0.25.0`) | Updated `esbuild` devDependency to `^0.28.0` in `package.json` and verified `npm install --dry-run` + `vite build` |
| 4 | Prepare GitHub `README.md` aligned with the 10-Mark Capstone rubric | Added complexity table, real-life justification, viva walkthrough, and AI usage log |
