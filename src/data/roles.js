export const SKILL_CATEGORIES = [
  'Core Languages',
  'Frameworks & Tools',
  'CS Fundamentals',
  'System/Workflow',
];

export const WEIGHT_VALUES = {
  Critical: 3,
  High: 2,
  Medium: 1,
};

export const STATUS_MULTIPLIERS = {
  matched: 1,
  partial: 0.5,
  missing: 0,
};

/**
 * Canonical skill library used by both the 8 built-in roles and the
 * Custom Job Description extractor. Every skill carries synonym aliases,
 * partial-match related keywords, learning time estimate, and 2 real
 * free learning resource links.
 */
export const SKILL_LIBRARY = {
  html: {
    id: 'html',
    name: 'HTML5 & Semantic Markup',
    category: 'Core Languages',
    hours: 6,
    aliases: ['html', 'html5', 'semantic html', 'semantic markup', 'web accessibility markup'],
    partialTerms: ['markup', 'dom', 'web page', 'front-end'],
    description: 'Accessible, SEO-friendly document structure with semantic landmarks and forms.',
    resources: [
      { label: 'MDN HTML Guide', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content', type: 'Docs' },
      { label: 'freeCodeCamp Responsive Web Design', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', type: 'Course' },
    ],
  },
  css: {
    id: 'css',
    name: 'CSS3 & Responsive Design',
    category: 'Core Languages',
    hours: 10,
    aliases: ['css', 'css3', 'flexbox', 'css grid', 'responsive design', 'tailwind', 'tailwindcss', 'tailwind css', 'sass', 'scss'],
    partialTerms: ['styling', 'media queries', 'bootstrap', 'ui layout'],
    description: 'Modern layouts with Flexbox, Grid, fluid spacing, and responsive breakpoints.',
    resources: [
      { label: 'MDN CSS Layout', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout', type: 'Docs' },
      { label: 'web.dev Learn CSS', url: 'https://web.dev/learn/css/', type: 'Guide' },
    ],
  },
  javascript: {
    id: 'javascript',
    name: 'JavaScript (ES6+)',
    category: 'Core Languages',
    hours: 18,
    aliases: ['javascript', 'js', 'es6', 'es6+', 'ecmascript', 'vanilla js', 'async/await', 'promises'],
    partialTerms: ['frontend scripting', 'dom manipulation', 'jquery', 'typescript'],
    description: 'Closures, asynchronous patterns, modules, array transforms, and DOM APIs.',
    resources: [
      { label: 'javascript.info Tutorial', url: 'https://javascript.info/', type: 'Guide' },
      { label: 'MDN JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', type: 'Docs' },
    ],
  },
  typescript: {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Core Languages',
    hours: 12,
    aliases: ['typescript', 'ts', 'tsx', 'static typing'],
    partialTerms: ['javascript', 'es6', 'js', 'prop-types'],
    description: 'Strict static types, generics, discriminated unions, and type-safe component props.',
    resources: [
      { label: 'TypeScript Official Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', type: 'Docs' },
      { label: 'roadmap.sh TypeScript', url: 'https://roadmap.sh/typescript', type: 'Roadmap' },
    ],
  },
  python: {
    id: 'python',
    name: 'Python',
    category: 'Core Languages',
    hours: 16,
    aliases: ['python', 'python3', 'py', 'python 3'],
    partialTerms: ['scripting', 'jupyter', 'flask', 'django', 'pandas'],
    description: 'Idiomatic Python data structures, comprehensions, virtual environments, and typing.',
    resources: [
      { label: 'Official Python Tutorial', url: 'https://docs.python.org/3/tutorial/', type: 'Docs' },
      { label: 'freeCodeCamp Scientific Computing with Python', url: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/', type: 'Course' },
    ],
  },
  java: {
    id: 'java',
    name: 'Java (17/21)',
    category: 'Core Languages',
    hours: 20,
    aliases: ['java', 'java 17', 'java 21', 'jdk', 'jvm', 'core java', 'java collections', 'streams api'],
    partialTerms: ['kotlin', 'oop', 'spring'],
    description: 'Collections framework, Streams API, generics, exception handling, and JVM basics.',
    resources: [
      { label: 'Dev.java Official Tutorials', url: 'https://dev.java/learn/', type: 'Docs' },
      { label: 'roadmap.sh Java', url: 'https://roadmap.sh/java', type: 'Roadmap' },
    ],
  },
  cpp: {
    id: 'cpp',
    name: 'C++ (Modern C++17/20)',
    category: 'Core Languages',
    hours: 24,
    aliases: ['c++', 'cpp', 'c++17', 'c++20', 'c++14', 'stl', 'standard template library', 'modern c++'],
    partialTerms: ['pointers', 'memory management', 'competitive programming'],
    description: 'RAII, smart pointers, STL containers/algorithms, move semantics, and templates.',
    resources: [
      { label: 'learncpp.com', url: 'https://www.learncpp.com/', type: 'Guide' },
      { label: 'cppreference.com', url: 'https://en.cppreference.com/w/', type: 'Docs' },
    ],
  },
  c_lang: {
    id: 'c_lang',
    name: 'C Programming',
    category: 'Core Languages',
    hours: 16,
    aliases: ['c programming', 'ansi c', 'c99', 'c11', 'c language', 'embedded c', 'gcc'],
    partialTerms: ['c++', 'pointers', 'malloc', 'low-level'],
    description: 'Manual memory management, pointers, structs, file descriptors, and undefined behavior.',
    resources: [
      { label: 'Beej’s Guide to C Programming', url: 'https://beej.us/guide/bgc/', type: 'Guide' },
      { label: 'cppreference C Documentation', url: 'https://en.cppreference.com/w/c', type: 'Docs' },
    ],
  },
  sql: {
    id: 'sql',
    name: 'SQL & Query Optimization',
    category: 'Core Languages',
    hours: 12,
    aliases: ['sql', 'mysql', 'sqlite', 'oracle sql', 't-sql', 'joins', 'window functions', 'rdbms'],
    partialTerms: ['postgresql', 'database', 'relational db', 'prisma'],
    description: 'Joins, CTEs, window functions, indexing strategies, and query execution plans.',
    resources: [
      { label: 'SQLBolt Interactive Lessons', url: 'https://sqlbolt.com/', type: 'Course' },
      { label: 'roadmap.sh SQL', url: 'https://roadmap.sh/sql', type: 'Roadmap' },
    ],
  },
  bash: {
    id: 'bash',
    name: 'Bash & Shell Scripting',
    category: 'Core Languages',
    hours: 8,
    aliases: ['bash', 'shell', 'shell scripting', 'zsh', 'posix shell', 'powershell', 'cli scripting'],
    partialTerms: ['linux', 'command line', 'terminal', 'unix'],
    description: 'Automation scripts, pipes, text processing (awk/sed/grep), exit codes, and cron.',
    resources: [
      { label: 'GNU Bash Reference Manual', url: 'https://www.gnu.org/software/bash/manual/', type: 'Docs' },
      { label: 'MIT Missing Semester: Shell Tools', url: 'https://missing.csail.mit.edu/2020/shell-tools/', type: 'Course' },
    ],
  },
  react: {
    id: 'react',
    name: 'React',
    category: 'Frameworks & Tools',
    hours: 16,
    aliases: ['react', 'reactjs', 'react.js', 'react hooks', 'jsx', 'tsx', 'vite'],
    partialTerms: ['javascript', 'next.js', 'spa', 'component library'],
    description: 'Hooks, component composition, controlled forms, memoization, and state lifting.',
    resources: [
      { label: 'React Official Docs', url: 'https://react.dev/learn', type: 'Docs' },
      { label: 'roadmap.sh React', url: 'https://roadmap.sh/react', type: 'Roadmap' },
    ],
  },
  nextjs: {
    id: 'nextjs',
    name: 'Next.js & SSR',
    category: 'Frameworks & Tools',
    hours: 12,
    aliases: ['next.js', 'nextjs', 'next js', 'server-side rendering', 'ssr', 'app router'],
    partialTerms: ['react', 'reactjs', 'full-stack'],
    description: 'App Router, server components, data fetching strategies, and route handlers.',
    resources: [
      { label: 'Next.js Learn Course', url: 'https://nextjs.org/learn', type: 'Course' },
      { label: 'Next.js Official Docs', url: 'https://nextjs.org/docs', type: 'Docs' },
    ],
  },
  state_mgmt: {
    id: 'state_mgmt',
    name: 'State Management',
    category: 'Frameworks & Tools',
    hours: 8,
    aliases: ['redux', 'redux toolkit', 'zustand', 'context api', 'react query', 'tanstack query', 'state management'],
    partialTerms: ['react', 'hooks', 'localstorage'],
    description: 'Predictable client and server state synchronization, caching, and optimistic UI.',
    resources: [
      { label: 'Redux Toolkit Official Docs', url: 'https://redux-toolkit.js.org/introduction/getting-started', type: 'Docs' },
      { label: 'TanStack Query Docs', url: 'https://tanstack.com/query/latest/docs/framework/react/overview', type: 'Docs' },
    ],
  },
  nodejs: {
    id: 'nodejs',
    name: 'Node.js & Express',
    category: 'Frameworks & Tools',
    hours: 14,
    aliases: ['node.js', 'nodejs', 'node js', 'express', 'expressjs', 'express.js', 'fastify', 'nestjs', 'mern'],
    partialTerms: ['javascript', 'backend', 'rest api', 'npm'],
    description: 'Event-driven runtime, middleware pipelines, request validation, and error handling.',
    resources: [
      { label: 'Node.js Official Learn Guide', url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs', type: 'Docs' },
      { label: 'Express Official Guide', url: 'https://expressjs.com/en/starter/installing.html', type: 'Docs' },
    ],
  },
  spring_boot: {
    id: 'spring_boot',
    name: 'Spring Boot',
    category: 'Frameworks & Tools',
    hours: 18,
    aliases: ['spring boot', 'springboot', 'spring framework', 'spring mvc', 'spring security', 'spring data'],
    partialTerms: ['java', 'maven', 'gradle', 'rest api'],
    description: 'Dependency injection, REST controllers, Spring Data JPA, and configuration profiles.',
    resources: [
      { label: 'Spring Boot Official Guides', url: 'https://spring.io/guides', type: 'Docs' },
      { label: 'roadmap.sh Spring Boot', url: 'https://roadmap.sh/spring-boot', type: 'Roadmap' },
    ],
  },
  maven_gradle: {
    id: 'maven_gradle',
    name: 'Maven / Gradle',
    category: 'Frameworks & Tools',
    hours: 6,
    aliases: ['maven', 'gradle', 'pom.xml', 'build.gradle', 'java build tools'],
    partialTerms: ['java', 'ci/cd', 'package manager'],
    description: 'Dependency lifecycle management, multi-module builds, plugins, and test runners.',
    resources: [
      { label: 'Apache Maven in 5 Minutes', url: 'https://maven.apache.org/guides/getting-started/maven-in-five-minutes.html', type: 'Docs' },
      { label: 'Gradle Building Java Apps', url: 'https://docs.gradle.org/current/userguide/building_java_projects.html', type: 'Docs' },
    ],
  },
  jpa_hibernate: {
    id: 'jpa_hibernate',
    name: 'JPA & Hibernate ORM',
    category: 'Frameworks & Tools',
    hours: 10,
    aliases: ['jpa', 'hibernate', 'spring data jpa', 'orm', 'entity mapping'],
    partialTerms: ['sql', 'spring boot', 'database'],
    description: 'Entity relationships, lazy vs. eager loading, transactions, and avoiding N+1 queries.',
    resources: [
      { label: 'Hibernate ORM Getting Started', url: 'https://hibernate.org/orm/documentation/', type: 'Docs' },
      { label: 'Spring Data JPA Reference', url: 'https://docs.spring.io/spring-data/jpa/reference/', type: 'Docs' },
    ],
  },
  junit: {
    id: 'junit',
    name: 'JUnit & Mockito Testing',
    category: 'Frameworks & Tools',
    hours: 8,
    aliases: ['junit', 'junit5', 'mockito', 'unit testing in java', 'spring boot test'],
    partialTerms: ['unit testing', 'tdd', 'automated testing'],
    description: 'Assertions, parameterized tests, mocking dependencies, and integration test slices.',
    resources: [
      { label: 'JUnit 5 User Guide', url: 'https://junit.org/junit5/docs/current/user-guide/', type: 'Docs' },
      { label: 'Mockito Official Docs', url: 'https://site.mockito.org/', type: 'Docs' },
    ],
  },
  postgresql: {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Frameworks & Tools',
    hours: 10,
    aliases: ['postgresql', 'postgres', 'psql', 'pgadmin', 'pgvector', 'supabase'],
    partialTerms: ['sql', 'mysql', 'database', 'relational'],
    description: 'Schemas, constraints, JSONB, migrations, indexes, and transactional integrity.',
    resources: [
      { label: 'PostgreSQL Official Tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html', type: 'Docs' },
      { label: 'roadmap.sh PostgreSQL DBA', url: 'https://roadmap.sh/postgresql-dba', type: 'Roadmap' },
    ],
  },
  mongodb: {
    id: 'mongodb',
    name: 'MongoDB & NoSQL',
    category: 'Frameworks & Tools',
    hours: 8,
    aliases: ['mongodb', 'mongo', 'mongoose', 'nosql', 'document database', 'firebase', 'firestore', 'dynamodb'],
    partialTerms: ['database', 'json', 'mern'],
    description: 'Document modeling, aggregation pipelines, indexing, and embedding vs. referencing.',
    resources: [
      { label: 'MongoDB University Free Courses', url: 'https://learn.mongodb.com/', type: 'Course' },
      { label: 'MongoDB Manual', url: 'https://www.mongodb.com/docs/manual/', type: 'Docs' },
    ],
  },
  redis: {
    id: 'redis',
    name: 'Redis & Caching',
    category: 'Frameworks & Tools',
    hours: 8,
    aliases: ['redis', 'caching', 'in-memory cache', 'memcached', 'rate limiting'],
    partialTerms: ['performance', 'backend', 'key-value'],
    description: 'TTL strategies, cache-aside pattern, sessions, rate limiters, and pub/sub queues.',
    resources: [
      { label: 'Redis Official University', url: 'https://redis.io/learn/', type: 'Docs' },
      { label: 'roadmap.sh Backend Performance', url: 'https://roadmap.sh/backend', type: 'Roadmap' },
    ],
  },
  testing: {
    id: 'testing',
    name: 'Automated Testing (Jest / Vitest)',
    category: 'Frameworks & Tools',
    hours: 10,
    aliases: ['jest', 'vitest', 'testing library', 'react testing library', 'cypress', 'playwright', 'unit testing', 'integration testing', 'pytest', 'tdd'],
    partialTerms: ['qa', 'debugging', 'verification'],
    description: 'Unit, integration, and end-to-end tests covering user flows and edge cases.',
    resources: [
      { label: 'Testing Library Docs', url: 'https://testing-library.com/docs/', type: 'Docs' },
      { label: 'Playwright Official Docs', url: 'https://playwright.dev/docs/intro', type: 'Docs' },
    ],
  },
  numpy_pandas: {
    id: 'numpy_pandas',
    name: 'NumPy & Pandas',
    category: 'Frameworks & Tools',
    hours: 14,
    aliases: ['numpy', 'pandas', 'dataframe', 'data wrangling', 'data cleaning', 'polars'],
    partialTerms: ['python', 'data analysis', 'csv', 'excel'],
    description: 'Vectorized array math, grouping, pivoting, missing-value imputation, and merges.',
    resources: [
      { label: 'Pandas Getting Started', url: 'https://pandas.pydata.org/docs/getting_started/index.html', type: 'Docs' },
      { label: 'NumPy Official Quickstart', url: 'https://numpy.org/doc/stable/user/quickstart.html', type: 'Docs' },
    ],
  },
  scikit_learn: {
    id: 'scikit_learn',
    name: 'Scikit-Learn',
    category: 'Frameworks & Tools',
    hours: 14,
    aliases: ['scikit-learn', 'sklearn', 'scikit learn', 'xgboost', 'lightgbm', 'classical ml'],
    partialTerms: ['machine learning', 'python', 'regression', 'classification'],
    description: 'Pipelines, cross-validation, feature scaling, tree ensembles, and model evaluation.',
    resources: [
      { label: 'Scikit-Learn User Guide', url: 'https://scikit-learn.org/stable/user_guide.html', type: 'Docs' },
      { label: 'Kaggle Intro to Machine Learning', url: 'https://www.kaggle.com/learn/intro-to-machine-learning', type: 'Course' },
    ],
  },
  pytorch_tf: {
    id: 'pytorch_tf',
    name: 'PyTorch / TensorFlow',
    category: 'Frameworks & Tools',
    hours: 20,
    aliases: ['pytorch', 'tensorflow', 'keras', 'deep learning', 'neural networks', 'torch', 'transformers', 'huggingface'],
    partialTerms: ['machine learning', 'python', 'gpu', 'ai'],
    description: 'Tensors, autograd, training loops, regularization, and transfer learning workflows.',
    resources: [
      { label: 'PyTorch Official Tutorials', url: 'https://pytorch.org/tutorials/', type: 'Docs' },
      { label: 'fast.ai Practical Deep Learning', url: 'https://course.fast.ai/', type: 'Course' },
    ],
  },
  data_viz: {
    id: 'data_viz',
    name: 'Data Visualization',
    category: 'Frameworks & Tools',
    hours: 8,
    aliases: ['matplotlib', 'seaborn', 'plotly', 'tableau', 'power bi', 'data visualization', 'eda'],
    partialTerms: ['charts', 'analytics', 'pandas', 'dashboards'],
    description: 'Exploratory plots, distributions, correlation visuals, and clear storytelling.',
    resources: [
      { label: 'Matplotlib Official Tutorials', url: 'https://matplotlib.org/stable/tutorials/index.html', type: 'Docs' },
      { label: 'Kaggle Data Visualization', url: 'https://www.kaggle.com/learn/data-visualization', type: 'Course' },
    ],
  },
  jupyter_mlflow: {
    id: 'jupyter_mlflow',
    name: 'Jupyter & Experiment Tracking',
    category: 'Frameworks & Tools',
    hours: 6,
    aliases: ['jupyter', 'jupyter notebook', 'colab', 'google colab', 'mlflow', 'weights & biases', 'wandb', 'dvc'],
    partialTerms: ['python', 'model tracking', 'reproducibility'],
    description: 'Reproducible notebooks, parameter logging, artifact versioning, and comparisons.',
    resources: [
      { label: 'Project Jupyter Docs', url: 'https://docs.jupyter.org/en/latest/', type: 'Docs' },
      { label: 'MLflow Quickstart', url: 'https://mlflow.org/docs/latest/getting-started/index.html', type: 'Docs' },
    ],
  },
  docker: {
    id: 'docker',
    name: 'Docker & Containers',
    category: 'Frameworks & Tools',
    hours: 12,
    aliases: ['docker', 'dockerfile', 'docker compose', 'docker-compose', 'containerization', 'containers', 'podman'],
    partialTerms: ['virtualization', 'image build', 'compose'],
    description: 'Multi-stage Dockerfiles, image optimization, networking, volumes, and Compose.',
    resources: [
      { label: 'Docker Official Get Started', url: 'https://docs.docker.com/get-started/', type: 'Docs' },
      { label: 'roadmap.sh Docker', url: 'https://roadmap.sh/docker', type: 'Roadmap' },
    ],
  },
  kubernetes: {
    id: 'kubernetes',
    name: 'Kubernetes',
    category: 'Frameworks & Tools',
    hours: 18,
    aliases: ['kubernetes', 'k8s', 'helm', 'kubectl', 'eks', 'gke', 'aks', 'minikube'],
    partialTerms: ['docker', 'containers', 'orchestration', 'cloud'],
    description: 'Pods, Deployments, Services, Ingress, ConfigMaps, Secrets, and autoscaling.',
    resources: [
      { label: 'Kubernetes Official Tutorials', url: 'https://kubernetes.io/docs/tutorials/', type: 'Docs' },
      { label: 'roadmap.sh Kubernetes', url: 'https://roadmap.sh/kubernetes', type: 'Roadmap' },
    ],
  },
  terraform: {
    id: 'terraform',
    name: 'Terraform / IaC',
    category: 'Frameworks & Tools',
    hours: 12,
    aliases: ['terraform', 'iac', 'infrastructure as code', 'ansible', 'cloudformation', 'pulumi', 'opentofu'],
    partialTerms: ['aws', 'cloud', 'automation', 'yaml'],
    description: 'Declarative provisioning, state files, modules, variables, and plan/apply cycles.',
    resources: [
      { label: 'HashiCorp Terraform Tutorials', url: 'https://developer.hashicorp.com/terraform/tutorials', type: 'Docs' },
      { label: 'roadmap.sh Terraform', url: 'https://roadmap.sh/terraform', type: 'Roadmap' },
    ],
  },
  cloud_platform: {
    id: 'cloud_platform',
    name: 'AWS / GCP / Azure Core',
    category: 'Frameworks & Tools',
    hours: 16,
    aliases: ['aws', 'amazon web services', 'gcp', 'google cloud', 'azure', 'ec2', 's3', 'lambda', 'cloud run', 'iam'],
    partialTerms: ['cloud', 'deployment', 'hosting', 'serverless'],
    description: 'Compute, object storage, VPC networking, IAM least privilege, and managed DBs.',
    resources: [
      { label: 'AWS Skill Builder (Free Tier)', url: 'https://aws.amazon.com/training/digital/', type: 'Course' },
      { label: 'roadmap.sh AWS', url: 'https://roadmap.sh/aws', type: 'Roadmap' },
    ],
  },
  cmake_build: {
    id: 'cmake_build',
    name: 'CMake & Build Systems',
    category: 'Frameworks & Tools',
    hours: 10,
    aliases: ['cmake', 'make', 'makefile', 'ninja', 'bazel', 'compiler flags', 'linking', 'clang'],
    partialTerms: ['c++', 'gcc', 'build system', 'linux'],
    description: 'Out-of-source builds, targets, static/shared linking, and compiler warnings.',
    resources: [
      { label: 'CMake Official Tutorial', url: 'https://cmake.org/cmake/help/latest/guide/tutorial/index.html', type: 'Docs' },
      { label: 'Makefile Tutorial', url: 'https://makefiletutorial.com/', type: 'Guide' },
    ],
  },
  debugging_perf: {
    id: 'debugging_perf',
    name: 'GDB / Valgrind & Profiling',
    category: 'Frameworks & Tools',
    hours: 10,
    aliases: ['gdb', 'lldb', 'valgrind', 'addresssanitizer', 'asan', 'perf', 'profiling', 'sanitizers'],
    partialTerms: ['debugging', 'memory leak', 'c++', 'performance'],
    description: 'Inspecting core dumps, memory leak detection, data races, and flamegraphs.',
    resources: [
      { label: 'Beej’s Quick Guide to GDB', url: 'https://beej.us/guide/bggdb/', type: 'Guide' },
      { label: 'Valgrind Quick Start Guide', url: 'https://valgrind.org/docs/manual/quick-start.html', type: 'Docs' },
    ],
  },
  wireshark_nmap: {
    id: 'wireshark_nmap',
    name: 'Wireshark & Nmap',
    category: 'Frameworks & Tools',
    hours: 10,
    aliases: ['wireshark', 'nmap', 'tcpdump', 'packet analysis', 'metasploit', 'packet capture', 'pcap'],
    partialTerms: ['networking', 'tcp/ip', 'security', 'ports'],
    description: 'Packet capture inspection, port discovery, service fingerprinting, and anomaly checks.',
    resources: [
      { label: 'Wireshark Official User Guide', url: 'https://www.wireshark.org/docs/wsug_html_chunked/', type: 'Docs' },
      { label: 'Nmap Official Book (Free)', url: 'https://nmap.org/book/', type: 'Guide' },
    ],
  },
  burp_owasp: {
    id: 'burp_owasp',
    name: 'Burp Suite & OWASP ZAP',
    category: 'Frameworks & Tools',
    hours: 12,
    aliases: ['burp suite', 'burpsuite', 'owasp zap', 'web proxy', 'penetration testing', 'pentesting'],
    partialTerms: ['owasp', 'http', 'web security', 'vulnerability'],
    description: 'Intercepting HTTP requests, session analysis, and testing OWASP Top 10 flaws.',
    resources: [
      { label: 'PortSwigger Web Security Academy', url: 'https://portswigger.net/web-security', type: 'Course' },
      { label: 'OWASP ZAP Getting Started', url: 'https://www.zaproxy.org/getting-started/', type: 'Docs' },
    ],
  },
  siem_logging: {
    id: 'siem_logging',
    name: 'SIEM & Log Analysis',
    category: 'Frameworks & Tools',
    hours: 12,
    aliases: ['siem', 'splunk', 'elk', 'elastic', 'wazuh', 'qradar', 'log analysis', 'sentinel', 'ids', 'ips', 'snort'],
    partialTerms: ['monitoring', 'logs', 'incident response', 'alerts'],
    description: 'Ingesting event logs, writing correlation queries, and triaging security alerts.',
    resources: [
      { label: 'Splunk Free Training', url: 'https://www.splunk.com/en_us/training/free-courses/overview.html', type: 'Course' },
      { label: 'Wazuh Official Docs', url: 'https://documentation.wazuh.com/current/index.html', type: 'Docs' },
    ],
  },
  dsa: {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    category: 'CS Fundamentals',
    hours: 30,
    aliases: ['data structures', 'algorithms', 'dsa', 'leetcode', 'big o', 'time complexity', 'dynamic programming', 'graph algorithms'],
    partialTerms: ['problem solving', 'trees', 'hash map', 'sorting', 'recursion'],
    description: 'Arrays, trees, graphs, heaps, dynamic programming, and asymptotic complexity.',
    resources: [
      { label: 'MIT 6.006 Intro to Algorithms (OCW)', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', type: 'Course' },
      { label: 'roadmap.sh Computer Science', url: 'https://roadmap.sh/computer-science', type: 'Roadmap' },
    ],
  },
  oop: {
    id: 'oop',
    name: 'Object-Oriented Programming (OOP)',
    category: 'CS Fundamentals',
    hours: 12,
    aliases: ['oop', 'object-oriented', 'object oriented', 'solid', 'solid principles', 'design patterns', 'encapsulation', 'polymorphism'],
    partialTerms: ['java', 'c++', 'classes', 'inheritance'],
    description: 'Encapsulation, polymorphism, composition over inheritance, and SOLID design.',
    resources: [
      { label: 'Refactoring Guru Design Patterns', url: 'https://refactoring.guru/design-patterns', type: 'Guide' },
      { label: 'freeCodeCamp SOLID Principles', url: 'https://www.freecodecamp.org/news/solid-principles-explained-in-plain-english/', type: 'Guide' },
    ],
  },
  web_perf_a11y: {
    id: 'web_perf_a11y',
    name: 'Web Performance & Accessibility',
    category: 'CS Fundamentals',
    hours: 10,
    aliases: ['accessibility', 'a11y', 'wcag', 'aria', 'core web vitals', 'lighthouse', 'web performance', 'seo'],
    partialTerms: ['html', 'semantic', 'responsive', 'ux'],
    description: 'Keyboard navigation, ARIA landmarks, color contrast, lazy loading, and CLS/LCP.',
    resources: [
      { label: 'web.dev Learn Accessibility', url: 'https://web.dev/learn/accessibility/', type: 'Course' },
      { label: 'web.dev Learn Performance', url: 'https://web.dev/learn/performance/', type: 'Guide' },
    ],
  },
  browser_http: {
    id: 'browser_http',
    name: 'Browser Internals & HTTP',
    category: 'CS Fundamentals',
    hours: 8,
    aliases: ['http', 'https', 'cors', 'cookies', 'localstorage', 'dom', 'event loop', 'browser storage', 'rest'],
    partialTerms: ['api', 'fetch', 'json', 'web'],
    description: 'HTTP verbs/status codes, caching headers, CORS, critical rendering path, and storage.',
    resources: [
      { label: 'MDN HTTP Overview', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview', type: 'Docs' },
      { label: 'web.dev How Browsers Work', url: 'https://web.dev/articles/howbrowserswork', type: 'Guide' },
    ],
  },
  rest_api: {
    id: 'rest_api',
    name: 'REST API Design & Auth',
    category: 'CS Fundamentals',
    hours: 10,
    aliases: ['rest api', 'restful', 'rest apis', 'graphql', 'jwt', 'oauth', 'oauth2', 'openapi', 'swagger', 'api design', 'authentication'],
    partialTerms: ['http', 'json', 'express', 'fastapi', 'endpoints'],
    description: 'Resource modeling, pagination, status codes, JWT/session auth, and OpenAPI docs.',
    resources: [
      { label: 'roadmap.sh API Design', url: 'https://roadmap.sh/api-design', type: 'Roadmap' },
      { label: 'MDN HTTP Authentication', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication', type: 'Docs' },
    ],
  },
  dbms: {
    id: 'dbms',
    name: 'DBMS & Normalization',
    category: 'CS Fundamentals',
    hours: 12,
    aliases: ['dbms', 'acid', 'transactions', 'database normalization', 'indexing', 'b-tree', 'schema design', 'database design'],
    partialTerms: ['sql', 'postgresql', 'mysql', 'mongodb'],
    description: 'ACID guarantees, isolation levels, B-tree indexes, normalization, and sharding basics.',
    resources: [
      { label: 'CMU Intro to Database Systems (Free)', url: 'https://15445.courses.cs.cmu.edu/', type: 'Course' },
      { label: 'Use The Index, Luke', url: 'https://use-the-index-luke.com/', type: 'Guide' },
    ],
  },
  stats_prob: {
    id: 'stats_prob',
    name: 'Statistics & Probability',
    category: 'CS Fundamentals',
    hours: 18,
    aliases: ['statistics', 'probability', 'hypothesis testing', 'bayesian', 'a/b testing', 'regression analysis', 'descriptive statistics'],
    partialTerms: ['math', 'analytics', 'p-value', 'data science'],
    description: 'Distributions, confidence intervals, p-values, Bayes theorem, and bias-variance.',
    resources: [
      { label: 'MIT 18.05 Probability & Statistics (OCW)', url: 'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/', type: 'Course' },
      { label: 'Seeing Theory Visual Intro', url: 'https://seeing-theory.brown.edu/', type: 'Guide' },
    ],
  },
  linear_algebra: {
    id: 'linear_algebra',
    name: 'Linear Algebra & Calculus',
    category: 'CS Fundamentals',
    hours: 16,
    aliases: ['linear algebra', 'matrix', 'matrices', 'eigenvalues', 'calculus', 'gradient descent', 'multivariate calculus', 'vectors'],
    partialTerms: ['mathematics', 'numpy', 'optimization'],
    description: 'Matrix multiplication, dot products, eigenvalues, gradients, and chain rule intuition.',
    resources: [
      { label: 'MIT 18.06 Linear Algebra (OCW)', url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/', type: 'Course' },
      { label: '3Blue1Brown Essence of Linear Algebra', url: 'https://www.3blue1brown.com/topics/linear-algebra', type: 'Course' },
    ],
  },
  os_internals: {
    id: 'os_internals',
    name: 'Operating Systems & Linux',
    category: 'CS Fundamentals',
    hours: 18,
    aliases: ['operating systems', 'os internals', 'linux', 'unix', 'ubuntu', 'processes', 'virtual memory', 'kernel', 'posix', 'systemd'],
    partialTerms: ['bash', 'terminal', 'command line', 'docker'],
    description: 'Processes, threads, scheduling, virtual memory, filesystems, and syscalls.',
    resources: [
      { label: 'OSTEP (Operating Systems: Three Easy Pieces)', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', type: 'Guide' },
      { label: 'roadmap.sh Linux', url: 'https://roadmap.sh/linux', type: 'Roadmap' },
    ],
  },
  concurrency: {
    id: 'concurrency',
    name: 'Concurrency & Multithreading',
    category: 'CS Fundamentals',
    hours: 16,
    aliases: ['multithreading', 'concurrency', 'mutex', 'semaphore', 'deadlock', 'pthreads', 'std::thread', 'atomics', 'parallel programming', 'async'],
    partialTerms: ['operating systems', 'threads', 'async/await', 'performance'],
    description: 'Locks, atomics, lock-free queues, race conditions, deadlocks, and thread pools.',
    resources: [
      { label: 'MIT 6.824 Distributed Systems (OCW)', url: 'https://pdos.csail.mit.edu/6.824/', type: 'Course' },
      { label: 'cppreference Thread Support', url: 'https://en.cppreference.com/w/cpp/thread', type: 'Docs' },
    ],
  },
  networking: {
    id: 'networking',
    name: 'Computer Networks (TCP/IP)',
    category: 'CS Fundamentals',
    hours: 14,
    aliases: ['tcp/ip', 'networking', 'computer networks', 'dns', 'tls', 'ssl', 'udp', 'sockets', 'subnetting', 'firewall', 'vpn', 'bgp'],
    partialTerms: ['http', 'https', 'ip address', 'cloud'],
    description: 'OSI layers, TCP handshakes, DNS resolution, TLS encryption, CIDR, and sockets.',
    resources: [
      { label: 'Beej’s Guide to Network Programming', url: 'https://beej.us/guide/bgnet/', type: 'Guide' },
      { label: 'Cloudflare Learning Center', url: 'https://www.cloudflare.com/learning/', type: 'Guide' },
    ],
  },
  comp_arch: {
    id: 'comp_arch',
    name: 'Computer Architecture & Memory',
    category: 'CS Fundamentals',
    hours: 16,
    aliases: ['computer architecture', 'cache locality', 'cpu cache', 'assembly', 'x86', 'arm', 'simd', 'virtual memory', 'bit manipulation'],
    partialTerms: ['c++', 'c programming', 'operating systems', 'low-level'],
    description: 'CPU pipelines, L1/L2/L3 cache locality, stack vs. heap, alignment, and SIMD basics.',
    resources: [
      { label: 'Nand2Tetris Free Course', url: 'https://www.nand2tetris.org/', type: 'Course' },
      { label: 'Algorithmica HPC Book', url: 'https://en.algorithmica.org/hpc/', type: 'Guide' },
    ],
  },
  owasp_top10: {
    id: 'owasp_top10',
    name: 'OWASP Top 10 & AppSec',
    category: 'CS Fundamentals',
    hours: 14,
    aliases: ['owasp', 'owasp top 10', 'xss', 'sql injection', 'sqli', 'csrf', 'ssrf', 'idor', 'appsec', 'application security'],
    partialTerms: ['security', 'web security', 'authentication', 'jwt'],
    description: 'Recognizing and mitigating injection, broken access control, XSS, and SSRF.',
    resources: [
      { label: 'OWASP Top Ten Official', url: 'https://owasp.org/www-project-top-ten/', type: 'Docs' },
      { label: 'PortSwigger Labs (Free)', url: 'https://portswigger.net/web-security/all-labs', type: 'Course' },
    ],
  },
  cryptography: {
    id: 'cryptography',
    name: 'Cryptography & PKI',
    category: 'CS Fundamentals',
    hours: 12,
    aliases: ['cryptography', 'encryption', 'hashing', 'aes', 'rsa', 'sha-256', 'pki', 'certificates', 'tls', 'public key'],
    partialTerms: ['https', 'ssl', 'security', 'jwt'],
    description: 'Symmetric vs. asymmetric ciphers, password hashing (Argon2/bcrypt), and TLS certs.',
    resources: [
      { label: 'CryptoHack Interactive Platform', url: 'https://cryptohack.org/', type: 'Course' },
      { label: 'Stanford Cryptography I (Notes)', url: 'https://crypto.stanford.edu/~dabo/cryptobook/', type: 'Guide' },
    ],
  },
  git: {
    id: 'git',
    name: 'Git & GitHub Workflow',
    category: 'System/Workflow',
    hours: 6,
    aliases: ['git', 'github', 'gitlab', 'version control', 'pull request', 'branching', 'rebase', 'merge'],
    partialTerms: ['collaboration', 'code review', 'repo'],
    description: 'Branch strategies, interactive rebase, PR reviews, bisect, and clean commit history.',
    resources: [
      { label: 'Pro Git Book (Official & Free)', url: 'https://git-scm.com/book/en/v2', type: 'Guide' },
      { label: 'Learn Git Branching Interactive', url: 'https://learngitbranching.js.org/', type: 'Course' },
    ],
  },
  cicd: {
    id: 'cicd',
    name: 'CI/CD Pipelines',
    category: 'System/Workflow',
    hours: 10,
    aliases: ['ci/cd', 'cicd', 'github actions', 'jenkins', 'gitlab ci', 'circleci', 'continuous integration', 'continuous deployment'],
    partialTerms: ['build pipeline', 'automated deploy', 'release pipeline', 'workflow automation'],
    description: 'Automated linting, tests, container builds, artifact signing, and zero-downtime deploys.',
    resources: [
      { label: 'GitHub Actions Official Docs', url: 'https://docs.github.com/en/actions', type: 'Docs' },
      { label: 'roadmap.sh DevOps CI/CD', url: 'https://roadmap.sh/devops', type: 'Roadmap' },
    ],
  },
  monitoring: {
    id: 'monitoring',
    name: 'Observability & Monitoring',
    category: 'System/Workflow',
    hours: 10,
    aliases: ['prometheus', 'grafana', 'opentelemetry', 'observability', 'monitoring', 'logging', 'metrics', 'datadog', 'tracing', 'sre'],
    partialTerms: ['logs', 'alerting', 'devops', 'performance'],
    description: 'Structured logging, RED metrics, distributed tracing, SLOs, and alerting dashboards.',
    resources: [
      { label: 'Prometheus Official Docs', url: 'https://prometheus.io/docs/introduction/overview/', type: 'Docs' },
      { label: 'Google SRE Book (Free)', url: 'https://sre.google/sre-book/table-of-contents/', type: 'Guide' },
    ],
  },
  system_design: {
    id: 'system_design',
    name: 'System Design Basics',
    category: 'System/Workflow',
    hours: 16,
    aliases: ['system design', 'scalability', 'microservices', 'load balancing', 'message queue', 'kafka', 'rabbitmq', 'distributed systems', 'sharding'],
    partialTerms: ['architecture', 'redis', 'caching', 'api design'],
    description: 'Load balancers, horizontal scaling, async queues, caching, and trade-off analysis.',
    resources: [
      { label: 'roadmap.sh System Design', url: 'https://roadmap.sh/system-design', type: 'Roadmap' },
      { label: 'System Design Primer (GitHub)', url: 'https://github.com/donnemartin/system-design-primer', type: 'Guide' },
    ],
  },
  mlops_deploy: {
    id: 'mlops_deploy',
    name: 'Model Deployment & FastAPI',
    category: 'System/Workflow',
    hours: 10,
    aliases: ['fastapi', 'mlops', 'model deployment', 'model serving', 'flask', 'streamlit', 'gradio', 'onnx'],
    partialTerms: ['rest api', 'docker', 'python', 'deployment'],
    description: 'Serving trained models via typed APIs, input validation, latency checks, and drift.',
    resources: [
      { label: 'FastAPI Official Tutorial', url: 'https://fastapi.tiangolo.com/tutorial/', type: 'Docs' },
      { label: 'Made With ML (Free MLOps Course)', url: 'https://madewithml.com/', type: 'Course' },
    ],
  },
  incident_response: {
    id: 'incident_response',
    name: 'Incident Response & SOC',
    category: 'System/Workflow',
    hours: 12,
    aliases: ['incident response', 'soc', 'threat hunting', 'triage', 'nist', 'mitre att&ck', 'forensics', 'playbooks', 'dfir'],
    partialTerms: ['siem', 'security', 'logs', 'risk assessment'],
    description: 'Triage playbooks, containment, MITRE ATT&CK mapping, and post-incident reviews.',
    resources: [
      { label: 'MITRE ATT&CK Framework', url: 'https://attack.mitre.org/', type: 'Docs' },
      { label: 'NIST Incident Handling Guide', url: 'https://csrc.nist.gov/publications/detail/sp/800-61/rev-2/final', type: 'Guide' },
    ],
  },
  threat_modeling: {
    id: 'threat_modeling',
    name: 'Threat Modeling & Compliance',
    category: 'System/Workflow',
    hours: 8,
    aliases: ['threat modeling', 'stride', 'iso 27001', 'soc 2', 'zero trust', 'vulnerability assessment', 'risk management', 'iam', 'rbac'],
    partialTerms: ['security', 'owasp', 'audit', 'authentication'],
    description: 'Attack surface mapping with STRIDE, least privilege, and security control audits.',
    resources: [
      { label: 'OWASP Threat Modeling Guide', url: 'https://owasp.org/www-community/Threat_Modeling', type: 'Docs' },
      { label: 'roadmap.sh Cyber Security', url: 'https://roadmap.sh/cyber-security', type: 'Roadmap' },
    ],
  },
  agile_code_review: {
    id: 'agile_code_review',
    name: 'Code Reviews & Documentation',
    category: 'System/Workflow',
    hours: 5,
    aliases: ['code review', 'agile', 'scrum', 'jira', 'technical documentation', 'readme', 'swagger', 'pair programming'],
    partialTerms: ['git', 'github', 'teamwork', 'collaboration'],
    description: 'Writing crisp PR descriptions, actionable review notes, ADRs, and API docs.',
    resources: [
      { label: 'Google Engineering Code Review Guide', url: 'https://google.github.io/eng-practices/review/', type: 'Guide' },
      { label: 'Write the Docs Beginner Guide', url: 'https://www.writethedocs.org/guide/', type: 'Guide' },
    ],
  },
  security_basics: {
    id: 'security_basics',
    name: 'Security Hygiene & Secrets',
    category: 'System/Workflow',
    hours: 6,
    aliases: ['secrets management', 'env variables', 'devsecops', 'sast', 'dependency scanning', 'https', 'csp', 'helmet', 'rbac'],
    partialTerms: ['security', 'authentication', 'oauth', 'jwt'],
    description: 'Secret scanning, dependency auditing, input sanitization, and CSP headers.',
    resources: [
      { label: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/', type: 'Docs' },
      { label: 'GitHub Secret Scanning Docs', url: 'https://docs.github.com/en/code-security/secret-scanning', type: 'Docs' },
    ],
  },
};

function makeRoleSkills(entries) {
  return entries.map(({ key, weight }) => ({
    ...SKILL_LIBRARY[key],
    weight,
  }));
}

export const JOB_ROLES = [
  {
    id: 'frontend-intern',
    title: 'Frontend Engineer Intern',
    shortTitle: 'Frontend Intern',
    summary: 'Build fast, accessible, responsive user interfaces with modern JavaScript, React, and TypeScript.',
    level: 'Internship / Entry',
    avgPrepWeeks: '4–6 weeks',
    skills: makeRoleSkills([
      { key: 'html', weight: 'Critical' },
      { key: 'css', weight: 'Critical' },
      { key: 'javascript', weight: 'Critical' },
      { key: 'react', weight: 'Critical' },
      { key: 'typescript', weight: 'High' },
      { key: 'nextjs', weight: 'Medium' },
      { key: 'state_mgmt', weight: 'High' },
      { key: 'testing', weight: 'High' },
      { key: 'dsa', weight: 'High' },
      { key: 'web_perf_a11y', weight: 'High' },
      { key: 'browser_http', weight: 'High' },
      { key: 'git', weight: 'Critical' },
      { key: 'cicd', weight: 'Medium' },
      { key: 'agile_code_review', weight: 'Medium' },
    ]),
    projects: [
      {
        title: 'Accessible Kanban & Sprint Board',
        difficulty: 'Intermediate',
        duration: '12–16 hrs',
        description:
          'Build a keyboard-navigable task board with drag-and-drop columns, optimistic local persistence, strict TypeScript state, and Vitest component tests.',
        skills: ['typescript', 'state_mgmt', 'testing', 'web_perf_a11y'],
      },
      {
        title: 'Core Web Vitals Movie Explorer',
        difficulty: 'Starter+',
        duration: '10–14 hrs',
        description:
          'Create a responsive search and filter app with debounced API calls, route-level code splitting, skeleton loaders, and a Lighthouse score above 95.',
        skills: ['nextjs', 'browser_http', 'web_perf_a11y', 'cicd'],
      },
    ],
  },
  {
    id: 'backend-intern',
    title: 'Backend Engineer Intern',
    shortTitle: 'Backend Intern',
    summary: 'Design reliable APIs, relational data models, caching layers, and observable server systems.',
    level: 'Internship / Entry',
    avgPrepWeeks: '5–8 weeks',
    skills: makeRoleSkills([
      { key: 'javascript', weight: 'High' },
      { key: 'python', weight: 'High' },
      { key: 'sql', weight: 'Critical' },
      { key: 'nodejs', weight: 'Critical' },
      { key: 'postgresql', weight: 'Critical' },
      { key: 'redis', weight: 'High' },
      { key: 'docker', weight: 'High' },
      { key: 'testing', weight: 'Medium' },
      { key: 'rest_api', weight: 'Critical' },
      { key: 'dbms', weight: 'High' },
      { key: 'dsa', weight: 'High' },
      { key: 'git', weight: 'Critical' },
      { key: 'system_design', weight: 'High' },
      { key: 'monitoring', weight: 'Medium' },
    ]),
    projects: [
      {
        title: 'Rate-Limited URL Shortener & Analytics API',
        difficulty: 'Intermediate',
        duration: '14–18 hrs',
        description:
          'Implement a REST API with PostgreSQL schema migrations, Redis sliding-window rate limiting, JWT auth, click analytics, and Docker Compose startup.',
        skills: ['postgresql', 'redis', 'rest_api', 'docker'],
      },
      {
        title: 'Webhook Delivery & Retry Queue Service',
        difficulty: 'Intermediate+',
        duration: '16–20 hrs',
        description:
          'Build an asynchronous event dispatcher with exponential backoff, idempotency keys, structured request logging, and automated integration tests.',
        skills: ['system_design', 'monitoring', 'dbms', 'testing'],
      },
    ],
  },
  {
    id: 'fullstack-developer',
    title: 'Full-Stack Web Developer',
    shortTitle: 'Full-Stack Dev',
    summary: 'Ship end-to-end web products from typed React UIs through REST APIs, databases, and CI/CD.',
    level: 'Internship / New Grad',
    avgPrepWeeks: '6–9 weeks',
    skills: makeRoleSkills([
      { key: 'javascript', weight: 'Critical' },
      { key: 'typescript', weight: 'High' },
      { key: 'sql', weight: 'Critical' },
      { key: 'html', weight: 'High' },
      { key: 'react', weight: 'Critical' },
      { key: 'nodejs', weight: 'Critical' },
      { key: 'postgresql', weight: 'Critical' },
      { key: 'mongodb', weight: 'Medium' },
      { key: 'docker', weight: 'High' },
      { key: 'rest_api', weight: 'Critical' },
      { key: 'dsa', weight: 'High' },
      { key: 'dbms', weight: 'Medium' },
      { key: 'git', weight: 'Critical' },
      { key: 'cicd', weight: 'High' },
      { key: 'security_basics', weight: 'Medium' },
    ]),
    projects: [
      {
        title: 'Collaborative Study Notes SaaS',
        difficulty: 'Intermediate',
        duration: '18–24 hrs',
        description:
          'Create a full-stack workspace with auth, Markdown notes, PostgreSQL full-text search, Dockerized backend, and GitHub Actions CI checks.',
        skills: ['typescript', 'postgresql', 'rest_api', 'docker', 'cicd'],
      },
      {
        title: 'Real-Time Expense Split Tracker',
        difficulty: 'Starter+',
        duration: '14–18 hrs',
        description:
          'Ship a group budget app with optimized debt settlement, validated endpoints, role-based access checks, and automated deployment.',
        skills: ['react', 'nodejs', 'dbms', 'security_basics'],
      },
    ],
  },
  {
    id: 'data-science-intern',
    title: 'Data Science & ML Intern',
    shortTitle: 'Data & ML Intern',
    summary: 'Turn raw datasets into validated predictive models, visual insights, and reproducible pipelines.',
    level: 'Internship / Entry',
    avgPrepWeeks: '6–8 weeks',
    skills: makeRoleSkills([
      { key: 'python', weight: 'Critical' },
      { key: 'sql', weight: 'Critical' },
      { key: 'bash', weight: 'Medium' },
      { key: 'numpy_pandas', weight: 'Critical' },
      { key: 'scikit_learn', weight: 'Critical' },
      { key: 'pytorch_tf', weight: 'High' },
      { key: 'data_viz', weight: 'High' },
      { key: 'jupyter_mlflow', weight: 'Medium' },
      { key: 'stats_prob', weight: 'Critical' },
      { key: 'linear_algebra', weight: 'High' },
      { key: 'dsa', weight: 'High' },
      { key: 'git', weight: 'High' },
      { key: 'mlops_deploy', weight: 'High' },
      { key: 'docker', weight: 'Medium' },
    ]),
    projects: [
      {
        title: 'End-to-End Student Churn Predictor',
        difficulty: 'Intermediate',
        duration: '16–20 hrs',
        description:
          'Clean raw telemetry with Pandas, run hypothesis tests, compare Scikit-Learn pipelines with MLflow logging, and serve predictions via FastAPI.',
        skills: ['numpy_pandas', 'scikit_learn', 'stats_prob', 'mlops_deploy'],
      },
      {
        title: 'Image Defect Classifier with Dashboard',
        difficulty: 'Intermediate+',
        duration: '18–22 hrs',
        description:
          'Fine-tune a PyTorch transfer-learning model, log confusion matrices and PR curves, package inference inside Docker, and publish an evaluation report.',
        skills: ['pytorch_tf', 'data_viz', 'jupyter_mlflow', 'docker'],
      },
    ],
  },
  {
    id: 'cloud-devops-intern',
    title: 'Cloud & DevOps Intern',
    shortTitle: 'Cloud & DevOps',
    summary: 'Automate infrastructure, container orchestration, CI/CD delivery, and reliability telemetry.',
    level: 'Internship / Entry',
    avgPrepWeeks: '6–9 weeks',
    skills: makeRoleSkills([
      { key: 'bash', weight: 'Critical' },
      { key: 'python', weight: 'High' },
      { key: 'sql', weight: 'Medium' },
      { key: 'docker', weight: 'Critical' },
      { key: 'kubernetes', weight: 'High' },
      { key: 'terraform', weight: 'High' },
      { key: 'cloud_platform', weight: 'Critical' },
      { key: 'os_internals', weight: 'Critical' },
      { key: 'networking', weight: 'High' },
      { key: 'security_basics', weight: 'Medium' },
      { key: 'git', weight: 'Critical' },
      { key: 'cicd', weight: 'Critical' },
      { key: 'monitoring', weight: 'High' },
      { key: 'system_design', weight: 'Medium' },
    ]),
    projects: [
      {
        title: 'Zero-Downtime Container Pipeline',
        difficulty: 'Intermediate',
        duration: '16–20 hrs',
        description:
          'Containerize a web API with multi-stage Docker builds, run automated security scans and deploys via GitHub Actions, and add Prometheus + Grafana alerts.',
        skills: ['docker', 'cicd', 'monitoring', 'security_basics'],
      },
      {
        title: 'Terraform Provisioned Cloud Cluster',
        difficulty: 'Intermediate+',
        duration: '18–24 hrs',
        description:
          'Define VPC networking, least-privilege IAM, and Kubernetes manifests using reusable Terraform modules with remote state and automated plan checks.',
        skills: ['terraform', 'kubernetes', 'cloud_platform', 'networking'],
      },
    ],
  },
  {
    id: 'java-swe-intern',
    title: 'Java Software Engineer Intern',
    shortTitle: 'Java SWE Intern',
    summary: 'Engineer maintainable enterprise services using Java, Spring Boot, relational data, and OOP design.',
    level: 'Internship / Entry',
    avgPrepWeeks: '5–8 weeks',
    skills: makeRoleSkills([
      { key: 'java', weight: 'Critical' },
      { key: 'sql', weight: 'Critical' },
      { key: 'spring_boot', weight: 'Critical' },
      { key: 'maven_gradle', weight: 'High' },
      { key: 'jpa_hibernate', weight: 'High' },
      { key: 'junit', weight: 'High' },
      { key: 'docker', weight: 'Medium' },
      { key: 'oop', weight: 'Critical' },
      { key: 'dsa', weight: 'Critical' },
      { key: 'dbms', weight: 'High' },
      { key: 'rest_api', weight: 'High' },
      { key: 'concurrency', weight: 'Medium' },
      { key: 'git', weight: 'Critical' },
      { key: 'cicd', weight: 'Medium' },
      { key: 'agile_code_review', weight: 'Medium' },
    ]),
    projects: [
      {
        title: 'Library Reservation Microservice',
        difficulty: 'Intermediate',
        duration: '16–20 hrs',
        description:
          'Build a Spring Boot 3 service with JPA entity mapping, transactional booking locks, Swagger docs, and comprehensive JUnit 5 + Mockito test coverage.',
        skills: ['spring_boot', 'jpa_hibernate', 'junit', 'rest_api'],
      },
      {
        title: 'Concurrent Log Ingestion CLI & API',
        difficulty: 'Intermediate+',
        duration: '14–18 hrs',
        description:
          'Parse structured server logs using Java thread pools and Streams API, persist summaries via PostgreSQL, and ship with a Maven CI build.',
        skills: ['java', 'concurrency', 'maven_gradle', 'cicd'],
      },
    ],
  },
  {
    id: 'cpp-systems-intern',
    title: 'C++ / Systems Programming Intern',
    shortTitle: 'C++ / Systems',
    summary: 'Write low-latency, memory-safe systems software close to the operating system and hardware.',
    level: 'Internship / Entry',
    avgPrepWeeks: '6–10 weeks',
    skills: makeRoleSkills([
      { key: 'cpp', weight: 'Critical' },
      { key: 'c_lang', weight: 'High' },
      { key: 'bash', weight: 'High' },
      { key: 'cmake_build', weight: 'Critical' },
      { key: 'debugging_perf', weight: 'High' },
      { key: 'os_internals', weight: 'Critical' },
      { key: 'concurrency', weight: 'Critical' },
      { key: 'comp_arch', weight: 'High' },
      { key: 'dsa', weight: 'Critical' },
      { key: 'oop', weight: 'Medium' },
      { key: 'networking', weight: 'Medium' },
      { key: 'git', weight: 'Critical' },
      { key: 'cicd', weight: 'Medium' },
    ]),
    projects: [
      {
        title: 'Multithreaded TCP Key-Value Store',
        difficulty: 'Intermediate+',
        duration: '20–26 hrs',
        description:
          'Build a compact in-memory server in modern C++20 with thread pools, mutex/RWLock safety, POSIX sockets, CMake tests, and zero Valgrind leaks.',
        skills: ['cpp', 'concurrency', 'networking', 'cmake_build', 'debugging_perf'],
      },
      {
        title: 'Custom Slab Memory Allocator & Benchmark',
        difficulty: 'Advanced',
        duration: '18–22 hrs',
        description:
          'Implement a fixed-block pool allocator in C/C++, verify alignment and fragmentation, and profile cache-miss improvements against standard malloc.',
        skills: ['c_lang', 'comp_arch', 'os_internals', 'debugging_perf'],
      },
    ],
  },
  {
    id: 'cybersecurity-intern',
    title: 'Cybersecurity Analyst Intern',
    shortTitle: 'Cybersecurity',
    summary: 'Monitor networks, triage security alerts, audit web apps, and strengthen defensive posture.',
    level: 'Internship / Entry',
    avgPrepWeeks: '6–9 weeks',
    skills: makeRoleSkills([
      { key: 'python', weight: 'High' },
      { key: 'bash', weight: 'Critical' },
      { key: 'sql', weight: 'Medium' },
      { key: 'wireshark_nmap', weight: 'Critical' },
      { key: 'burp_owasp', weight: 'High' },
      { key: 'siem_logging', weight: 'Critical' },
      { key: 'networking', weight: 'Critical' },
      { key: 'os_internals', weight: 'High' },
      { key: 'owasp_top10', weight: 'Critical' },
      { key: 'cryptography', weight: 'High' },
      { key: 'incident_response', weight: 'High' },
      { key: 'threat_modeling', weight: 'High' },
      { key: 'git', weight: 'Medium' },
      { key: 'cloud_platform', weight: 'Medium' },
    ]),
    projects: [
      {
        title: 'Home Lab SIEM & Brute-Force Detector',
        difficulty: 'Intermediate',
        duration: '16–20 hrs',
        description:
          'Spin up Wazuh or Splunk Free to ingest Linux SSH and HTTP logs, author custom alert rules, map events to MITRE ATT&CK, and document triage steps.',
        skills: ['siem_logging', 'incident_response', 'os_internals', 'bash'],
      },
      {
        title: 'OWASP Juice Shop Audit & Hardening Report',
        difficulty: 'Starter+',
        duration: '12–16 hrs',
        description:
          'Inspect traffic with Burp Suite and Wireshark against a legal lab app, reproduce 5 OWASP Top 10 flaws, and write a prioritized remediation brief.',
        skills: ['burp_owasp', 'owasp_top10', 'wireshark_nmap', 'threat_modeling'],
      },
    ],
  },
];

export const SAMPLE_RESUME = `AARAV SHARMA
B.Tech Computer Science & Engineering (2027) | Bengaluru, India
Email: aarav.sharma@example.edu | GitHub: github.com/aaravsharma | LinkedIn: linkedin.com/in/aaravsharma

EDUCATION
National Institute of Technology — B.Tech in Computer Science (CGPA: 8.6/10)
Relevant Coursework: Data Structures & Algorithms (DSA), OOP, DBMS, Operating Systems, Computer Networks

TECHNICAL SKILLS
Languages: JavaScript (ES6+), Python, Java, C++, SQL, HTML5, CSS3
Frameworks & Libraries: ReactJS, Node.js, Express, Tailwind CSS, Pandas, NumPy
Databases & Tools: MongoDB, MySQL, Git, GitHub, Postman, VS Code, Linux (Ubuntu)
Concepts: REST APIs, HTTP/HTTPS, MVC, Agile, Unit Testing basics

EXPERIENCE
Software Engineering Intern — CampusLabs (May 2026 – Jul 2026)
• Built responsive student dashboard components using ReactJS, Tailwind CSS, and REST APIs, reducing page load wait times by 28%.
• Developed Node.js and Express endpoints backed by MySQL and MongoDB to handle 1,200+ weekly event registrations.
• Collaborated via Git pull requests and participated in sprint code reviews and technical documentation.

PROJECTS
1. TaskPulse — Collaborative Study Planner (React, Express, MongoDB)
• Engineered a full-stack study tracker with JWT authentication, CRUD REST APIs, and localStorage offline fallback.
• Wrote modular React hooks and implemented clean semantic HTML with responsive Flexbox and CSS Grid layouts.

2. AlgoLens — Sorting & Graph Visualizer (JavaScript, HTML5, CSS3)
• Interactive browser tool demonstrating BFS, DFS, Dijkstra, and QuickSort with time complexity comparisons.
• Deployed publicly on GitHub Pages with clean Git branching workflow.

3. ExpenseInsight — CSV Spending Analyzer (Python, Pandas, NumPy)
• Processed 5,000+ bank CSV rows to categorize monthly expenses and generate summary tables using SQL and Pandas.

CERTIFICATIONS & ACTIVITIES
• freeCodeCamp JavaScript Algorithms & Data Structures
• Solved 250+ LeetCode problems focused on arrays, trees, graphs, and dynamic programming
• Core member, Open Source Coding Club — mentored 40+ juniors on Git & GitHub basics`;
