/**
 * Real conceptual multiple-choice questions for the interactive Concept Quiz.
 * Zero pre-seeded user scores — session accuracy and streaks start at 0.
 */
export const CONCEPT_QUESTIONS = [
  {
    id: 'q-js-closure',
    skillId: 'javascript',
    category: 'Core Languages',
    prompt: 'What does a JavaScript closure allow an inner function to access?',
    options: [
      'Only global window variables',
      'Variables from its outer lexical scope even after the outer function returns',
      'Private CSS properties on sibling DOM nodes',
      'Only variables declared with var inside try/catch blocks',
    ],
    answerIndex: 1,
    explanation:
      'A closure captures its surrounding lexical environment at creation time, preserving access to outer variables across asynchronous calls or returned callbacks.',
  },
  {
    id: 'q-dsa-hash',
    skillId: 'dsa',
    category: 'CS Fundamentals',
    prompt: 'What is the average-case time complexity of looking up a key in a hash table?',
    options: ['O(n log n)', 'O(log n)', 'O(1)', 'O(n)'],
    answerIndex: 2,
    explanation:
      'A good hash function distributes keys evenly across buckets, giving constant O(1) expected time for insert, lookup, and delete.',
  },
  {
    id: 'q-http-401-403',
    skillId: 'rest_api',
    category: 'CS Fundamentals',
    prompt: 'Which HTTP status code specifically indicates you are authenticated, but lack permission?',
    options: ['401 Unauthorized', '403 Forbidden', '404 Not Found', '409 Conflict'],
    answerIndex: 1,
    explanation:
      '401 means missing or invalid authentication credentials. 403 means the server knows who you are, but forbids access to that resource.',
  },
  {
    id: 'q-react-key',
    skillId: 'react',
    category: 'Frameworks & Tools',
    prompt: 'Why should React list items use stable unique IDs as `key` instead of array indexes when items reorder?',
    options: [
      'Array indexes throw a syntax error in strict mode',
      'Stable keys let React match existing DOM/state instances accurately when items move or get removed',
      'Keys automatically memoize every child prop with React.memo',
      'Keys are required for Tailwind CSS utility classes to apply',
    ],
    answerIndex: 1,
    explanation:
      'If items are inserted, deleted, or sorted, index keys shift and cause React to reuse wrong component state and DOM nodes.',
  },
  {
    id: 'q-sql-index',
    skillId: 'sql',
    category: 'Core Languages',
    prompt: 'What is the primary trade-off when adding B-tree indexes to a relational database table?',
    options: [
      'Reads slow down while writes speed up',
      'SELECT queries become slower on WHERE filters',
      'Read lookups accelerate while INSERT/UPDATE/DELETE and storage cost increase',
      'Foreign key constraints stop working automatically',
    ],
    answerIndex: 2,
    explanation:
      'Every write must also maintain the index structure and consume disk/memory, so you index frequently queried filter/join columns selectively.',
  },
  {
    id: 'q-git-rebase',
    skillId: 'git',
    category: 'System/Workflow',
    prompt: 'What happens to commit history when you run `git rebase main` on a private feature branch?',
    options: [
      'It deletes all changes made on main',
      'It replays your branch commits on top of main, creating new commit hashes for a linear history',
      'It creates a merge commit linking both branch tips without rewriting hashes',
      'It permanently disables pull requests on GitHub',
    ],
    answerIndex: 1,
    explanation:
      'Rebase rewrites your feature commits on top of the latest main commit for a clean linear history — safe on unshared feature branches.',
  },
  {
    id: 'q-docker-layer',
    skillId: 'docker',
    category: 'Frameworks & Tools',
    prompt: 'Why should `COPY package*.json ./` and `RUN npm install` appear BEFORE `COPY . .` in a Dockerfile?',
    options: [
      'Docker requires JSON files to be copied alphabetically',
      'So Docker caches the installed dependencies layer whenever only source code changes',
      'Otherwise Node.js cannot read node_modules at runtime',
      'It disables network access during the build stage',
    ],
    answerIndex: 1,
    explanation:
      'Docker caches layers sequentially. Putting dependency manifests before app source avoids reinstalling packages on every tiny code edit.',
  },
  {
    id: 'q-ts-unknown',
    skillId: 'typescript',
    category: 'Core Languages',
    prompt: 'How does TypeScript’s `unknown` type differ from `any`?',
    options: [
      '`unknown` disables all compiler checks globally',
      '`unknown` forces you to narrow or validate the value before using properties or calling methods',
      '`unknown` can only hold null or undefined',
      '`unknown` exists only at runtime inside JavaScript',
    ],
    answerIndex: 1,
    explanation:
      'Both accept any assigned value, but `unknown` is type-safe: you must check its type (e.g., typeof or type guard) before operating on it.',
  },
  {
    id: 'q-owasp-sqli',
    skillId: 'owasp_top10',
    category: 'CS Fundamentals',
    prompt: 'What is the most reliable defense against SQL Injection (SQLi)?',
    options: [
      'Stripping spaces from the input field on the client side',
      'Parameterized queries / prepared statements that separate SQL structure from user data',
      'Hiding database table names inside CSS comments',
      'Converting queries to uppercase strings',
    ],
    answerIndex: 1,
    explanation:
      'Prepared statements bind user input strictly as data literals, preventing crafted characters from altering the SQL command syntax.',
  },
  {
    id: 'q-os-deadlock',
    skillId: 'concurrency',
    category: 'CS Fundamentals',
    prompt: 'Which strategy reliably prevents circular-wait deadlocks when acquiring multiple locks?',
    options: [
      'Never use mutexes in multi-threaded apps',
      'Acquire all required locks in a single consistent global order across every thread',
      'Sleep for a random millisecond before reading shared memory',
      'Increase CPU core count in the container config',
    ],
    answerIndex: 1,
    explanation:
      'Enforcing a consistent lock acquisition hierarchy breaks the circular wait condition—one of the four Coffman conditions required for deadlock.',
  },
  {
    id: 'q-net-tls',
    skillId: 'networking',
    category: 'CS Fundamentals',
    prompt: 'In HTTPS, what role does DNS play before the TCP and TLS handshakes begin?',
    options: [
      'Encrypts the JSON payload inside the browser',
      'Resolves the human-readable domain name into an IP address',
      'Assigns the HTTP 200 status code to static assets',
      'Caches React component props in localStorage',
    ],
    answerIndex: 1,
    explanation:
      'DNS translates a hostname like developer.mozilla.org into a routable IP address so the client knows where to open the TCP connection.',
  },
  {
    id: 'q-ml-overfit',
    skillId: 'scikit_learn',
    category: 'Frameworks & Tools',
    prompt: 'A model achieves 99% accuracy on training data but 62% on unseen test data. What is happening?',
    options: [
      'Underfitting (high bias)',
      'Overfitting (high variance)',
      'Perfect generalization',
      'Label encoding succeeded',
    ],
    answerIndex: 1,
    explanation:
      'The model memorized training noise instead of learning general patterns. Regularization, more data, cross-validation, or simpler features help reduce variance.',
  },
];
