/**
 * CodeEditorPane.jsx
 *
 * A self-contained code editor textarea that manages its own local state
 * so that every keystroke does NOT cause the entire App component to re-render.
 *
 * Strategy:
 * - Local `useState` absorbs every keystroke instantly (fast, local re-render only).
 * - A debounced callback syncs the value up to the parent every 150 ms.
 * - A `useEffect` on `initialCode` resets local state when the challenge changes.
 */

import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { Terminal } from 'lucide-react';

const CodeEditorPane = memo(function CodeEditorPane({ initialCode, onCodeChange }) {
  const [localCode, setLocalCode] = useState(initialCode ?? '');
  const debounceRef = useRef(null);
  const textareaRef = useRef(null);

  // Sync from parent when challenge/starter code changes
  useEffect(() => {
    setLocalCode(initialCode ?? '');
  }, [initialCode]);

  // Debounced upward sync — parent only sees updates every 150 ms
  const handleChange = useCallback((e) => {
    const val = e.target.value;
    setLocalCode(val);

    // Clear any pending debounce
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      onCodeChange(val);
    }, 150);
  }, [onCodeChange]);

  // Cleanup debounce timer on unmount
  useEffect(() => () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
  }, []);

  // Flush immediately when the textarea loses focus (before Run / Submit)
  const handleBlur = useCallback((e) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    onCodeChange(e.target.value);
  }, [onCodeChange]);

  // Tab key support — insert 4 spaces instead of moving focus
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = textareaRef.current;
      if (!ta) return;
      const start = ta.selectionStart;
      const end   = ta.selectionEnd;
      const indent = '    '; // 4 spaces

      const newVal = localCode.slice(0, start) + indent + localCode.slice(end);
      setLocalCode(newVal);

      // Flush to parent immediately for tab indents
      if (debounceRef.current) clearTimeout(debounceRef.current);
      onCodeChange(newVal);

      // Restore cursor position after React re-renders
      requestAnimationFrame(() => {
        if (ta) {
          ta.selectionStart = start + indent.length;
          ta.selectionEnd   = start + indent.length;
        }
      });
    }
  }, [localCode, onCodeChange]);

  // Count lines for the gutter
  const lineCount = localCode.split('\n').length;

  return (
    <div className="glass rounded-2xl border border-slate-800 overflow-hidden flex flex-col">
      {/* Header bar */}
      <div className="bg-slate-950/80 px-5 py-3 border-b border-slate-900 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 font-mono text-slate-400">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <span>Main.java</span>
        </div>
        <div className="text-[10px] text-slate-500">JDK 17 simulation</div>
      </div>

      {/* Editor body: line numbers + textarea */}
      <div className="flex bg-[#0b0f19] font-mono text-sm leading-relaxed p-4 min-h-[300px] relative">
        {/* Line number gutter */}
        <div
          className="select-none text-right pr-4 text-slate-700 border-r border-slate-900/80 w-10 shrink-0"
          aria-hidden="true"
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Code textarea */}
        <textarea
          ref={textareaRef}
          value={localCode}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          className="flex-grow bg-transparent pl-4 text-slate-100 placeholder-slate-800 focus:outline-none resize-none font-mono text-sm leading-relaxed min-h-[300px]"
          style={{ tabSize: 4 }}
          placeholder="// Enter Java code here..."
        />
      </div>
    </div>
  );
});

export default CodeEditorPane;
