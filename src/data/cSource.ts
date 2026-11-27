export const C_SOURCE_CODE = `#include <stdio.h>
#include <string.h>
#include <stdbool.h>

#define MAX 10       // Maximum number of actions each stack can hold
#define TEXT_LEN 100 // Maximum length of a single typed text action
#define DOC_LEN 1000 // Maximum length of the active document buffer

// ============================================================================
// Custom Array-Based Stack Structure (No external libraries/containers)
// ============================================================================
typedef struct {
    char items[MAX][TEXT_LEN]; // 2D array storing each text action as a string
    int top;                   // Index of top item (-1 means stack is empty)
    char name[20];             // Stack label for clear debug & warning output
} Stack;

// Initialize a stack before use by setting top = -1
void initStack(Stack *s, const char *name) {
    s->top = -1;
    strncpy(s->name, name, sizeof(s->name) - 1);
    s->name[sizeof(s->name) - 1] = '\\0';
}

// Returns true when the stack has no elements
bool isEmpty(const Stack *s) {
    return s->top == -1;
}

// Returns true when the stack has reached maximum capacity MAX
bool isFull(const Stack *s) {
    return s->top == MAX - 1;
}

// Returns the current number of elements stored in the stack
int size(const Stack *s) {
    return s->top + 1;
}

// Pushes a text action onto the top of the stack
bool push(Stack *s, const char *action) {
    if (isFull(s)) {
        printf("[Warning] %s Overflow! Maximum capacity (%d) reached.\\n",
               s->name, MAX);
        return false;
    }

    s->top++; // Move top index up to the next empty slot
    strncpy(s->items[s->top], action, TEXT_LEN - 1);
    s->items[s->top][TEXT_LEN - 1] = '\\0'; // Ensure null-termination
    return true;
}

// Pops the top action out of the stack and copies it into outAction
bool pop(Stack *s, char *outAction) {
    if (isEmpty(s)) {
        printf("[Warning] %s Underflow! Stack is empty.\\n", s->name);
        outAction[0] = '\\0';
        return false;
    }

    strcpy(outAction, s->items[s->top]); // Copy top string to caller's buffer
    s->top--;                            // Move top down (logical removal)
    return true;
}

// Returns a pointer to the top element without removing it
const char* peek(const Stack *s) {
    if (isEmpty(s)) {
        return "";
    }
    return s->items[s->top];
}

// Clears the entire stack in O(1) time by resetting top to -1.
// Called on RedoStack whenever a new edit creates a fresh timeline branch.
void clearStack(Stack *s) {
    s->top = -1;
}

// Displays all items in the stack from top to bottom for debugging/viva
void displayDebug(const Stack *s) {
    printf("%s [Size: %d/%d, top=%d, isEmpty=%s, isFull=%s]\\n",
           s->name,
           size(s),
           MAX,
           s->top,
           isEmpty(s) ? "true" : "false",
           isFull(s) ? "true" : "false");

    if (isEmpty(s)) {
        printf("   (empty)\\n");
        return;
    }

    printf("   Top of Stack ->\\n");
    for (int i = s->top; i >= 0; i--) {
        printf("   [%d] \\"%s\\"", i, s->items[i]);
        if (i == s->top) {
            printf("  <-- TOP (peek)");
        }
        printf("\\n");
    }
}

// ============================================================================
// Input Helpers (Clean line-based reading to avoid scanf newline bugs)
// ============================================================================

// Reads one line of text safely and strips the trailing '\\n'
bool readLine(char *buffer, int maxLen) {
    if (fgets(buffer, maxLen, stdin) == NULL) {
        return false; // End of input (EOF)
    }
    size_t len = strlen(buffer);
    if (len > 0 && buffer[len - 1] == '\\n') {
        buffer[len - 1] = '\\0';
    }
    return true;
}

// Reads and validates a menu integer choice (returns -1 on invalid input)
int readMenuChoice(void) {
    char line[32];
    if (!readLine(line, sizeof(line))) {
        return 5; // Exit gracefully on EOF
    }

    int i = 0;
    // Skip leading spaces
    while (line[i] == ' ' || line[i] == '\\t') {
        i++;
    }

    // Reject empty line
    if (line[i] == '\\0') {
        return -1;
    }

    // Parse digits only
    int value = 0;
    while (line[i] >= '0' && line[i] <= '9') {
        value = value * 10 + (line[i] - '0');
        i++;
    }

    // Skip trailing spaces
    while (line[i] == ' ' || line[i] == '\\t') {
        i++;
    }

    // If any non-digit character remains, input is invalid
    if (line[i] != '\\0') {
        return -1;
    }

    return value;
}

// ============================================================================
// Main Menu-Driven Text Editor Loop
// ============================================================================
int main(void) {
    char document[DOC_LEN] = ""; // Active text buffer
    Stack UndoStack, RedoStack;

    // Initialize both custom stacks
    initStack(&UndoStack, "UndoStack");
    initStack(&RedoStack, "RedoStack");

    printf("====================================================\\n");
    printf("   CLI Text Editor (Custom Two-Stack Undo / Redo)   \\n");
    printf("   Language: Pure C | Max Stack Capacity (MAX): %d\\n", MAX);
    printf("====================================================\\n");

    while (1) {
        printf("\\n--- MENU ---\\n");
        printf("1. Type / Append Text\\n");
        printf("2. Undo Last Action\\n");
        printf("3. Redo Last Action\\n");
        printf("4. View Current Text & Stack Debug Info\\n");
        printf("5. Exit\\n");
        printf("Enter choice (1-5): ");

        int choice = readMenuChoice();

        if (choice == 1) {
            // Option 1: Type / Append Text
            char newText[TEXT_LEN];
            printf("Enter text to append: ");
            if (!readLine(newText, sizeof(newText))) {
                break;
            }

            // Handle empty input gracefully
            if (strlen(newText) == 0) {
                printf("[Info] Empty input ignored. Document state unchanged.\\n");
                continue;
            }

            // Prevent Stack Overflow before modifying the document
            if (isFull(&UndoStack)) {
                printf("[Error] Stack Overflow! UndoStack is full (%d/%d). Undo or exit before typing more.\\n",
                       MAX, MAX);
                continue;
            }

            // Prevent document buffer overflow
            if (strlen(document) + strlen(newText) >= DOC_LEN) {
                printf("[Error] Document buffer limit (%d chars) reached.\\n", DOC_LEN - 1);
                continue;
            }

            // 1. Push the typed text onto UndoStack
            push(&UndoStack, newText);

            // 2. Append newText to the active document
            strcat(document, newText);

            // 3. IMPORTANT EDGE CASE: Clear RedoStack on a new edit so old
            //    undone branches cannot be re-applied over new text.
            if (!isEmpty(&RedoStack)) {
                clearStack(&RedoStack);
                printf("[History] New edit detected: RedoStack cleared.\\n");
            }

            printf("[OK] Appended \\"%s\\" to document.\\n", newText);

        } else if (choice == 2) {
            // Option 2: Undo Last Action (Ctrl+Z equivalent)
            if (isEmpty(&UndoStack)) {
                printf("[Warning] Nothing to undo / Stack Underflow.\\n");
                continue;
            }

            char lastAction[TEXT_LEN];

            // 1. Pop the most recent action from UndoStack
            pop(&UndoStack, lastAction);

            // 2. Push that action onto RedoStack so it can be redone later
            if (!push(&RedoStack, lastAction)) {
                push(&UndoStack, lastAction); // Restore on failure
                continue;
            }

            // 3. Revert document by truncating the lastAction length from the end
            size_t docLen = strlen(document);
            size_t actLen = strlen(lastAction);
            if (docLen >= actLen) {
                document[docLen - actLen] = '\\0';
            }

            printf("[Undo] Reverted \\"%s\\".\\n", lastAction);

        } else if (choice == 3) {
            // Option 3: Redo Last Action (Ctrl+Y equivalent)
            if (isEmpty(&RedoStack)) {
                printf("[Warning] Nothing to redo / Stack Underflow.\\n");
                continue;
            }

            char redoAction[TEXT_LEN];

            // 1. Pop the most recently undone action from RedoStack
            pop(&RedoStack, redoAction);

            // 2. Push it back onto UndoStack
            if (!push(&UndoStack, redoAction)) {
                push(&RedoStack, redoAction); // Restore on failure
                continue;
            }

            // 3. Re-apply the text to the active document
            strcat(document, redoAction);

            printf("[Redo] Re-applied \\"%s\\".\\n", redoAction);

        } else if (choice == 4) {
            // Option 4: View Current Text & Stack Debug Info
            printf("\\n================ DOCUMENT STATE ================\\n");
            printf("Active Text: \\"%s\\"\\n", document);
            printf("Length     : %zu characters\\n", strlen(document));
            printf("Next Undo  : \\"%s\\"\\n", peek(&UndoStack));
            printf("Next Redo  : \\"%s\\"\\n", peek(&RedoStack));
            printf("------------------------------------------------\\n");
            displayDebug(&UndoStack);
            printf("------------------------------------------------\\n");
            displayDebug(&RedoStack);
            printf("================================================\\n");

        } else if (choice == 5) {
            // Option 5: Exit
            printf("Exiting Text Editor. Goodbye!\\n");
            break;

        } else {
            // Invalid menu selection
            printf("[Invalid Input] Please enter a valid option between 1 and 5.\\n");
        }
    }

    return 0;
}
`;

export interface VivaItem {
  question: string;
  answer: string;
  complexity: string;
}

export const VIVA_ITEMS: VivaItem[] = [
  {
    question: "Why use two separate stacks (UndoStack and RedoStack) instead of one?",
    answer:
      "Undo requires Last-In, First-Out (LIFO) reversal of recent edits, while Redo requires LIFO re-application of the most recently undone edits. Moving an action between UndoStack and RedoStack preserves exact chronological order in both directions without shifting array elements.",
    complexity: "O(1) per transfer",
  },
  {
    question: "Why must RedoStack be cleared whenever a new text edit is performed?",
    answer:
      "If you undo action B and then type a new action C, you have created a new timeline branch. Keeping B in RedoStack would let the user re-apply an outdated edit over C. Calling clearStack(&RedoStack) resets top = -1 immediately.",
    complexity: "O(1) via top = -1",
  },
  {
    question: "Why do we pass Stack *s (a pointer) to push(), pop(), and initStack()?",
    answer:
      "In C, function arguments are passed by value. Passing a struct directly would modify a temporary copy instead of the real stack. Passing &UndoStack lets functions modify s->top and s->items directly, while read-only helpers like peek() and isEmpty() use const Stack *s.",
    complexity: "O(1) pointer pass",
  },
  {
    question: "How does reverting text work in C without string classes?",
    answer:
      "C strings end with a null terminator '\\0'. When Undo pops lastAction of length actLen from a document of length docLen, setting document[docLen - actLen] = '\\0' cleanly truncates the appended text from the end in constant time.",
    complexity: "O(1) truncation",
  },
  {
    question: "How does this program prevent Stack Overflow and Stack Underflow?",
    answer:
      "Every push() checks isFull(s) (s->top == MAX - 1) before incrementing s->top, preventing out-of-bounds writes. Every pop() checks isEmpty(s) (s->top == -1) before reading s->items[s->top], printing a clear warning instead of crashing.",
    complexity: "O(1) boundary checks",
  },
  {
    question: "Why read input with fgets() instead of scanf()?",
    answer:
      "scanf(\"%d\", &choice) stops at whitespace and leaves the newline '\\n' in stdin, causing the next text read to appear empty, and fails infinitely on non-numeric input like 'abc'. Using fgets() + readMenuChoice() reads complete lines safely every time.",
    complexity: "O(L) line length",
  },
];
