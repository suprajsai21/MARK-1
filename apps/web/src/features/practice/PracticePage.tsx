import { useRef, useState } from 'react';
import { PRACTICE_PROBLEMS } from './problems.js';
import { runTests, type RunOutcome, type Sandbox } from './run-code.js';

export function PracticePage({ onBack, sandbox }: { onBack?: () => void; sandbox?: Sandbox }) {
  const [selectedId, setSelectedId] = useState<string>(PRACTICE_PROBLEMS[0]!.id);
  const currentProblem = PRACTICE_PROBLEMS.find((p) => p.id === selectedId) || PRACTICE_PROBLEMS[0]!;
  const [editorText, setEditorText] = useState<string>(currentProblem.starterCode);
  const [outcome, setOutcome] = useState<RunOutcome | null>(null);
  const [running, setRunning] = useState(false);
  // Changes whenever the code or problem does, so a late result is never shown for newer code.
  const runId = useRef(0);

  const clearRun = () => {
    runId.current += 1;
    setOutcome(null);
    setRunning(false);
  };

  const updateCode = (code: string) => {
    setEditorText(code);
    clearRun();
  };

  const handleSelectProblem = (id: string) => {
    setSelectedId(id);
    const prob = PRACTICE_PROBLEMS.find((p) => p.id === id);
    if (prob) {
      updateCode(prob.starterCode);
    }
  };

  const runCode = async () => {
    clearRun();
    const id = runId.current;
    setRunning(true);
    const result = await runTests(currentProblem, editorText, sandbox);
    if (id !== runId.current) return;
    setOutcome(result);
    setRunning(false);
  };

  return (
    <div className="practice-playground">
      <header className="practice-header">
        <div className="header-left">
          {onBack && (
            <button type="button" className="action secondary" onClick={onBack}>
              ← Back to Portal
            </button>
          )}
          <div>
            <h1 className="practice-title">Practice Coding Sandbox</h1>
            <p className="practice-subtitle">
              Authorized practice mode. The MARK-1 extension can capture this problem, think through it, and insert reviewed solutions.
            </p>
          </div>
        </div>
        <div className="practice-badge">
          <span className="live-dot" /> Authorized Practice Environment
        </div>
      </header>

      <div className="problem-selector-tabs">
        {PRACTICE_PROBLEMS.map((problem) => (
          <button
            key={problem.id}
            type="button"
            className={`tab-btn ${problem.id === selectedId ? 'active' : ''}`}
            onClick={() => handleSelectProblem(problem.id)}
          >
            {problem.title} <span className="diff-pill">{problem.difficulty}</span>
          </button>
        ))}
      </div>

      <div className="practice-grid">
        <section className="problem-panel" aria-labelledby="problem-heading">
          <div data-testid="question-prompt" className="question-prompt-container">
            <h2 id="problem-heading" className="problem-title">
              {currentProblem.title}
            </h2>
            <p className="problem-desc">{currentProblem.description}</p>
            <p className="problem-desc">
              Write it in JavaScript as <code>{currentProblem.signature}</code>.
            </p>
            <div className="sample-block">
              <strong>Sample Input:</strong> <code>{currentProblem.sampleInput}</code>
              <br />
              <strong>Sample Output:</strong> <code>{currentProblem.sampleOutput}</code>
            </div>
            <div className="constraints-block">
              <strong>Constraints:</strong> <span>{currentProblem.constraints}</span>
            </div>
          </div>
        </section>

        <section className="editor-panel" aria-labelledby="editor-heading">
          <div className="editor-header">
            <h2 id="editor-heading" className="editor-title">Solution Editor</h2>
            <div className="editor-actions">
              <button
                type="button"
                className="action secondary compact"
                onClick={() => updateCode(currentProblem.starterCode)}
              >
                Reset
              </button>
              <button type="button" className="action compact" disabled={running} onClick={() => void runCode()}>
                {running ? 'Running…' : 'Run Code'}
              </button>
            </div>
          </div>

          <label htmlFor="practice-code-editor" className="sr-only">
            Practice Code Editor
          </label>
          <textarea
            id="practice-code-editor"
            data-testid="code-editor"
            className="code-editor"
            value={editorText}
            onChange={(e) => updateCode(e.target.value)}
            placeholder="Write or insert your code solution here..."
            rows={14}
            spellCheck={false}
          />

          <div role="status">
            {outcome && (
              <div className={`test-output ${outcome.kind === 'passed' ? 'success' : 'pending'}`}>
                {outcome.kind === 'passed' && <>✓ Passed all {outcome.total} tests.</>}
                {outcome.kind === 'error' && outcome.message}
                {outcome.kind === 'failed' && (
                  <>
                    Passed {outcome.passed} of {outcome.total} tests. For input <code>{outcome.input}</code>, expected{' '}
                    <code>{outcome.expected}</code> but got <code>{outcome.actual}</code>.
                  </>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
