import { describe, expect, it } from 'vitest';
import { PRACTICE_PROBLEMS } from './problems.js';
import { runTests, WORKER_SOURCE, type Sandbox, type SandboxReply } from './run-code.js';

/** Runs the real worker code in this process, without the iframe and worker around it. */
const inProcess: Sandbox = async (job) => {
  let reply: SandboxReply | undefined;
  const self: { postMessage(value: SandboxReply): void; onmessage?: (event: { data: unknown }) => void } = {
    postMessage: (value) => { reply = value; },
  };
  new Function('self', WORKER_SOURCE)(self);
  self.onmessage!({ data: structuredClone(job) });
  return reply!;
};

const SOLUTIONS: Record<string, string> = {
  'two-sum': `function twoSum(nums, target) {
    const seen = new Map();
    for (let i = 0; i < nums.length; i++) {
      if (seen.has(target - nums[i])) return [i, seen.get(target - nums[i])];
      seen.set(nums[i], i);
    }
  }`,
  'reverse-string': 'const reverseString = (s) => { s.reverse(); };',
  'valid-palindrome': `function isPalindrome(s) {
    const t = s.toLowerCase().replace(/[^a-z0-9]/g, '');
    return t === [...t].reverse().join('');
  }`,
};

describe('running practice code', () => {
  for (const problem of PRACTICE_PROBLEMS) {
    it(`passes a correct answer and fails the starter code for ${problem.title}`, async () => {
      await expect(runTests(problem, SOLUTIONS[problem.id]!, inProcess)).resolves.toEqual({ kind: 'passed', total: 4 });
      expect((await runTests(problem, problem.starterCode, inProcess)).kind).toBe('failed');
    });
  }

  const twoSum = PRACTICE_PROBLEMS[0]!;

  it('reports text that is not code as an error', async () => {
    const outcome = await runTests(twoSum, 'this is not code', inProcess);
    expect(outcome).toMatchObject({ kind: 'error', message: expect.stringContaining('SyntaxError') });
  });

  it('asks for the named function when it is missing', async () => {
    await expect(runTests(twoSum, 'const other = 1;', inProcess)).resolves.toEqual({
      kind: 'error', message: 'Define a function named twoSum.',
    });
  });

  it('shows an error thrown by the solution', async () => {
    const outcome = await runTests(twoSum, 'function twoSum() { throw new Error("oops"); }', inProcess);
    expect(outcome).toMatchObject({ kind: 'failed', passed: 0, actual: 'Error: oops' });
  });

  it('rejects an answer that is right for only some tests', async () => {
    const outcome = await runTests(twoSum, 'const twoSum = () => [0, 1];', inProcess);
    expect(outcome).toMatchObject({ kind: 'failed', passed: 2, total: 4, expected: '[1,2]', actual: '[0,1]' });
  });
});
