import type { PracticeProblem } from './problems.js';

/** What the sandbox reports for one test: the answer as JSON, or the error thrown. */
export type RawResult = { actual: string } | { error: string };
export type SandboxReply = { kind: 'results'; results: RawResult[] } | { kind: 'error'; message: string };
export type SandboxJob = { source: string; functionName: string; check: 'return' | 'argument'; args: unknown[][] };
export type Sandbox = (job: SandboxJob) => Promise<SandboxReply>;

export type RunOutcome =
  | { kind: 'passed'; total: number }
  | { kind: 'failed'; passed: number; total: number; input: string; expected: string; actual: string }
  | { kind: 'error'; message: string };

export const TIME_LIMIT_MS = 3000;

/** Runs inside the worker. Kept as text because it cannot use anything from this module. */
export const WORKER_SOURCE = `
self.onmessage = (event) => {
  const { source, functionName, check, args } = event.data;
  const describe = (error) => (error instanceof Error ? error.name + ': ' + error.message : String(error));
  let solution;
  try {
    solution = new Function(source + '\\n;return typeof ' + functionName + " === 'function' ? " + functionName + ' : undefined;')();
  } catch (error) {
    self.postMessage({ kind: 'error', message: describe(error) });
    return;
  }
  if (!solution) {
    self.postMessage({ kind: 'error', message: 'Define a function named ' + functionName + '.' });
    return;
  }
  const results = args.map((input) => {
    try {
      const returned = solution(...input);
      const value = check === 'argument' ? input[0] : returned;
      return { actual: JSON.stringify(value) ?? 'undefined' };
    } catch (error) {
      return { error: describe(error) };
    }
  });
  self.postMessage({ kind: 'results', results });
};
`;

// The frame has no access to the portal's origin, storage or cookies, and its
// policy blocks network requests. The worker lets a stuck loop be stopped.
const FRAME_HTML = `<!doctype html>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:">
<script>
addEventListener('message', (event) => {
  if (event.source !== parent) return;
  const { worker: code, job } = event.data;
  const worker = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
  worker.onmessage = (reply) => parent.postMessage(reply.data, '*');
  worker.onerror = (error) => parent.postMessage({ kind: 'error', message: error.message || 'The code could not run.' }, '*');
  worker.postMessage(job);
});
</script>`;

export const runInSandbox: Sandbox = (job) =>
  new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.hidden = true;
    frame.srcdoc = FRAME_HTML;

    const finish = (reply: SandboxReply) => {
      clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      frame.remove();
      resolve(reply);
    };
    const onMessage = (event: MessageEvent) => {
      if (event.source === frame.contentWindow) finish(event.data as SandboxReply);
    };
    const timer = setTimeout(
      () => finish({ kind: 'error', message: `Stopped after ${TIME_LIMIT_MS / 1000} seconds. Check for a loop that never ends.` }),
      TIME_LIMIT_MS,
    );

    window.addEventListener('message', onMessage);
    frame.addEventListener('load', () => frame.contentWindow?.postMessage({ worker: WORKER_SOURCE, job }, '*'), { once: true });
    document.body.appendChild(frame);
  });

function matches(problem: PracticeProblem, actual: string, expected: unknown): boolean {
  if (!problem.anyOrder) return actual === JSON.stringify(expected);
  const sorted = (value: unknown) =>
    Array.isArray(value) ? JSON.stringify(value.map((item) => JSON.stringify(item)).sort()) : null;
  try {
    const answer = sorted(JSON.parse(actual));
    return answer !== null && answer === sorted(expected);
  } catch {
    return false;
  }
}

export async function runTests(problem: PracticeProblem, source: string, sandbox: Sandbox = runInSandbox): Promise<RunOutcome> {
  const reply = await sandbox({
    source,
    functionName: problem.functionName,
    check: problem.check,
    args: problem.tests.map((test) => test.args),
  });
  if (reply.kind === 'error') return reply;

  const total = problem.tests.length;
  const passes = problem.tests.map((test, index) => {
    const result = reply.results[index];
    return result !== undefined && 'actual' in result && matches(problem, result.actual, test.expected);
  });
  const firstFailure = passes.indexOf(false);
  if (firstFailure === -1) return { kind: 'passed', total };

  const test = problem.tests[firstFailure]!;
  const result = reply.results[firstFailure];
  return {
    kind: 'failed',
    passed: passes.filter(Boolean).length,
    total,
    input: test.args.map((arg) => JSON.stringify(arg)).join(', '),
    expected: JSON.stringify(test.expected),
    actual: result === undefined ? 'nothing' : 'actual' in result ? result.actual : result.error,
  };
}
