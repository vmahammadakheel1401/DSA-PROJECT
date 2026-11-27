export const README_MARKDOWN = `# CLI Text Editor Using Two Custom Stacks (Pure C)

A standalone, menu-driven CLI text editor written in **pure C** that implements **Undo** (\`Ctrl+Z\`) and **Redo** (\`Ctrl+Y\`) using two custom array-based stacks (\`UndoStack\` and \`RedoStack\`), paired with an interactive web-based stack visualizer and viva study workbench.

> Built to satisfy all criteria of the **DSA Capstone Evaluation Rubric (10 Marks)**: custom data structure implementation without external container libraries, real-life justification & complexity analysis, working live demo, viva readiness, and GitHub documentation with AI usage log.

---

## 1. Real-Life Fit & Why Two Stacks?

Every modern text editor (VS Code, Microsoft Word, Google Docs, Notepad++) relies on **Last-In, First-Out (LIFO)** history tracking:

- **Typing / Appending Text**: Pushes each new edit onto \`UndoStack\`. Any previously undone edits in \`RedoStack\` are cleared because a new edit creates a new timeline branch.
- **Undo (\`Ctrl+Z\`)**: Pops the most recent action from \`UndoStack\`, pushes it onto \`RedoStack\`, and reverts the document state.
- **Redo (\`Ctrl+Y\`)**: Pops the most recently undone action from \`RedoStack\`, pushes it back onto \`UndoStack\`, and re-applies the text to the document.

Using two separate stacks avoids scanning or shifting elements in an array—every state transition happens strictly at \`top\` in **O(1)** time.

---

## 2. Data Structure & Implemented Operations

Implemented from scratch in \`c/text_editor.c\` using a fixed-size C \`struct\`:

\`\`\`c
typedef struct {
    char items[MAX][TEXT_LEN]; // Fixed-size 2D array holding text actions
    int top;                   // Index of top element (-1 when empty)
    char name[20];             // Stack identifier ("UndoStack" / "RedoStack")
} Stack;
\`\`\`

- \`initStack(Stack *s, const char *name)\` — Sets \`s->top = -1\`
- \`isEmpty(const Stack *s)\` — Returns \`true\` when \`s->top == -1\`
- \`isFull(const Stack *s)\` — Returns \`true\` when \`s->top == MAX - 1\`
- \`size(const Stack *s)\` — Returns \`s->top + 1\`
- \`push(Stack *s, const char *action)\` — Guards \`isFull\`, increments \`top\`, copies string
- \`pop(Stack *s, char *outAction)\` — Guards \`isEmpty\`, copies top item, decrements \`top\`
- \`peek(const Stack *s)\` — Returns \`s->items[s->top]\` without removing it
- \`clearStack(Stack *s)\` — Resets \`s->top = -1\` on branching edits
- \`displayDebug(const Stack *s)\` — Prints stack contents top-to-bottom

---

## 3. Time & Space Complexity Analysis

| Operation | Time Complexity | Space Complexity | Explanation |
| :--- | :--- | :--- | :--- |
| \`initStack\` | **O(1)** | O(1) | Sets \`top = -1\` and copies fixed label |
| \`isEmpty\` / \`isFull\` / \`size\` | **O(1)** | O(1) | Single integer comparison or arithmetic |
| \`peek\` | **O(1)** | O(1) | Direct array index \`s->items[s->top]\` |
| \`push\` / \`pop\` | **O(L)** (bounded O(1)) | O(1) auxiliary | Copies string at \`s->items[s->top]\` |
| \`clearStack\` | **O(1)** | O(1) | Logical reset via \`s->top = -1\` |
| **Total Stack Memory** | — | **O(MAX × TEXT_LEN)** | Fixed static allocation for both stacks |

---

## 4. How to Compile & Run (C CLI Program)

\`\`\`bash
gcc -std=c11 -Wall -Wextra c/text_editor.c -o text_editor
./text_editor
\`\`\`

---

## 5. AI Usage Log

| Step | Prompt / Task | Outcome & Verification |
| :--- | :--- | :--- |
| 1 | Implement custom array-based \`Stack\` (\`UndoStack\` & \`RedoStack\`) in pure C | Verified with \`gcc -std=c11 -Wall -Wextra -Werror\` across underflow, overflow, empty input, invalid menu, and branching edit cases |
| 2 | Build interactive web visualizer for live Capstone demo | Created React + Tailwind visualizer with C source download and viva guide |
| 3 | Fix Vercel build dependency conflict | Updated \`esbuild\` to \`^0.28.0\` in \`package.json\` and verified production build |
| 4 | Add GitHub README aligned with 10-Mark rubric | Documented operations, complexity, viva points, and AI usage log |
`;
