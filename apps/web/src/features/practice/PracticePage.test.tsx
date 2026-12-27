import { afterEach, describe, expect, it } from 'vitest';
import { act, render, screen, fireEvent, cleanup } from '@testing-library/react';
import { PracticePage } from './PracticePage.js';
import type { SandboxReply } from './run-code.js';

describe('PracticePage', () => {
  afterEach(() => {
    cleanup();
  });
  it('renders problem prompt with data-testid="question-prompt" for extension capture', () => {
    render(<PracticePage />);
    const promptEl = screen.getByTestId('question-prompt');
    expect(promptEl).toBeDefined();
    expect(promptEl.textContent).toContain('Two Sum');
    expect(promptEl.textContent).toContain('Sample Input:');
  });

  it('renders code editor with starter code', () => {
    render(<PracticePage />);
    const editor = screen.getByTestId('code-editor') as HTMLTextAreaElement;
    expect(editor.value).toContain('function twoSum');
  });

  it('switches problems when clicking tab buttons', () => {
    render(<PracticePage />);
    const reverseTab = screen.getByRole('button', { name: /Reverse String/i });
    fireEvent.click(reverseTab);

    const promptEl = screen.getByTestId('question-prompt');
    expect(promptEl.textContent).toContain('Reverse String');

    const editor = screen.getByTestId('code-editor') as HTMLTextAreaElement;
    expect(editor.value).toContain('function reverseString');
  });

  it('reports a pass only when the answers are right', async () => {
    const answers = [[1, 0], [1, 2], [0, 1], [3, 0]];
    render(<PracticePage sandbox={async () => ({ kind: 'results', results: answers.map((a) => ({ actual: JSON.stringify(a) })) })} />);
    fireEvent.click(screen.getByRole('button', { name: /Run Code/i }));
    expect(await screen.findByText(/Passed all 4 tests/i)).toBeDefined();
  });

  it('shows the first failing test for a wrong answer', async () => {
    render(<PracticePage sandbox={async (job) => ({ kind: 'results', results: job.args.map(() => ({ actual: '[0,1]' })) })} />);
    fireEvent.click(screen.getByRole('button', { name: /Run Code/i }));
    expect((await screen.findByText(/Passed 2 of 4 tests/i)).textContent).toContain('expected [1,2] but got [0,1]');
  });

  it('drops a result that arrives after the code has changed', async () => {
    let reply: (value: SandboxReply) => void = () => {};
    render(<PracticePage sandbox={() => new Promise((resolve) => { reply = resolve; })} />);
    fireEvent.click(screen.getByRole('button', { name: /Run Code/i }));
    fireEvent.change(screen.getByTestId('code-editor'), { target: { value: 'changed' } });
    await act(async () => reply({ kind: 'error', message: 'old result' }));
    expect(screen.queryByText('old result')).toBeNull();
  });
});
