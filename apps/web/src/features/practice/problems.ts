export type PracticeTest = { args: unknown[]; expected: unknown };

export type PracticeProblem = {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  functionName: string;
  signature: string;
  starterCode: string;
  sampleInput: string;
  sampleOutput: string;
  constraints: string;
  /** `argument`: the function edits its first argument, so that is what gets checked. */
  check: 'return' | 'argument';
  /** The answer is a list that may be returned in any order. */
  anyOrder?: boolean;
  tests: PracticeTest[];
};

export const PRACTICE_PROBLEMS: PracticeProblem[] = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    description:
      'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice. You can return the answer in any order.',
    functionName: 'twoSum',
    signature: 'function twoSum(nums, target)',
    starterCode: 'function twoSum(nums, target) {\n  // Write your solution here\n}\n',
    sampleInput: 'nums = [2,7,11,15], target = 9',
    sampleOutput: '[0,1] (because nums[0] + nums[1] == 9)',
    constraints: '2 <= nums.length <= 10^4, -10^9 <= nums[i] <= 10^9, exactly one valid answer exists.',
    check: 'return',
    anyOrder: true,
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[-4, 10, 1, 7], 3], expected: [0, 3] },
    ],
  },
  {
    id: 'reverse-string',
    title: 'Reverse String',
    difficulty: 'Easy',
    description:
      'Write a function that reverses a string. The input string is given as an array of characters s. You must do this by modifying the input array in-place with O(1) extra memory.',
    functionName: 'reverseString',
    signature: 'function reverseString(s)',
    starterCode: 'function reverseString(s) {\n  // Change s in place. You do not need to return anything.\n}\n',
    sampleInput: 's = ["h","e","l","l","o"]',
    sampleOutput: '["o","l","l","e","h"]',
    constraints: '1 <= s.length <= 10^5, s[i] is a printable ascii character.',
    check: 'argument',
    tests: [
      { args: [['h', 'e', 'l', 'l', 'o']], expected: ['o', 'l', 'l', 'e', 'h'] },
      { args: [['H', 'a', 'n', 'n', 'a', 'h']], expected: ['h', 'a', 'n', 'n', 'a', 'H'] },
      { args: [['a']], expected: ['a'] },
      { args: [['a', 'b']], expected: ['b', 'a'] },
    ],
  },
  {
    id: 'valid-palindrome',
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    description:
      'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers. Given a string s, return true if it is a palindrome, or false otherwise.',
    functionName: 'isPalindrome',
    signature: 'function isPalindrome(s)',
    starterCode: 'function isPalindrome(s) {\n  // Write your solution here\n}\n',
    sampleInput: 's = "A man, a plan, a canal: Panama"',
    sampleOutput: 'true (Explanation: "amanaplanacanalpanama" is a palindrome)',
    constraints: '1 <= s.length <= 2 * 10^5, s consists only of printable ASCII characters.',
    check: 'return',
    tests: [
      { args: ['A man, a plan, a canal: Panama'], expected: true },
      { args: ['race a car'], expected: false },
      { args: [' '], expected: true },
      { args: ['0P'], expected: false },
    ],
  },
];
