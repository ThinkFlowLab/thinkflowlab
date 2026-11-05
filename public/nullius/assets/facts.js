/* Product baseline: Nullius main d1c14a18628e9a602ba84db3c2df387188283845.
   Exported from bundled definitions with standard.match.fit; no personal overlays.
   Integration procedure and branch-only exclusions: see the website README.
   Scene numbers explicitly labelled Illustrative are not measured results. */
window.NULLIUS_FACTS = (() => {
  const VERIFIED = window.NULLIUS_PRODUCT_FACTS;
  const PORTS = [
    { id: 'agent.task/v1', name: 'One task', what: 'One prompt in, one turn; the answer is the agent’s final message.', kit: 'Reply with one exact word', checks: 3 },
    { id: 'agent.workspace/v1', name: 'Workspace files', what: 'The session’s working directory is the unit’s workspace; the agent reads and writes files there.', kit: 'Write a file; fix a one-line bug so a test passes', checks: 2 },
    { id: 'agent.tools/v1', name: 'MCP tools', what: 'The agent calls the tools of the MCP servers given to its session.', kit: 'Twenty tools of a small shipping office: two basic checks, three skills', checks: 5,
      skills: { decoys: 'chooses the right tool among similar ones', chain: 'feeds one tool’s answer into the next, three times over', retry: 'reads a tool’s error and calls it again, corrected' } },
    { id: 'agent.conversation/v1', name: 'Conversation', what: 'Several prompts in one session, each answered in its own turn, the earlier ones remembered.', kit: 'Turn 2 asks for what turn 1 said', checks: 2 },
    { id: 'feature.memory/v1', name: 'Memory', what: 'add a session, then recall for a question: the memory gives back what it kept.', kit: 'Six sessions, one fact among distractors: the recall must carry it', checks: 2 },
  ];
  const BROWSER = { id: 'agent.browser/v1', name: 'Browser', what: 'A browser, through an MCP server Nullius starts.', kit: null };

  // the benchmarks: what each needs of an agent or a feature, the upstream it runs at a pin, what runs it.
  // Catalogue entries; runner coverage and saved checks differ by dataset/version.
  const BENCHMARKS = [
    { key: 'gsm8k', title: 'GSM8K', category: 'Math', tasks: '1,319', needs: ['agent.task/v1'], upstream: 'openai/grade-school-math', pin: '3101c7d', runners: ['nullius'], origin: 'official', scored: 'Exact final answer',
      proofs: { stable: true, leak: true, nop: '0/1319', oracle: '1319/1319' } },
    { key: 'humaneval', title: 'HumanEval', category: 'Coding', tasks: '164', needs: ['agent.workspace/v1'], upstream: 'openai/human-eval', pin: '6d43fb9', runners: ['nullius'], origin: 'official', scored: 'pass@1' },
    { key: 'swe-bench-verified', title: 'SWE-bench Verified', category: 'Coding', tasks: '500', needs: ['agent.workspace/v1'], upstream: 'SWE-bench/SWE-bench', pin: 'v5.0.1', runners: ['nullius', 'harbor'], origin: 'official', scored: 'The failing tests pass, the passing ones still pass' },
    { key: 'tau3-bench', title: 'τ³-bench', category: 'Customer service', tasks: '375', needs: ['agent.tools/v1', 'agent.conversation/v1'], upstream: 'sierra-research/tau2-bench', pin: 'v1.0.1', runners: ['nullius', 'harbor'], origin: 'official', scored: 'τ² evaluator' },
    { key: 'terminal-bench', title: 'Terminal-Bench 2.0', category: 'Terminal', tasks: '89', needs: ['agent.workspace/v1'], upstream: 'laude-institute/terminal-bench-2', pin: '2fd12b8', runners: ['nullius', 'harbor'], origin: 'official', scored: 'Test script' },
    { key: 'locomo', title: 'LoCoMo', category: 'Memory', tasks: '10', needs: ['feature.memory/v1'], upstream: 'snap-research/locomo', pin: '3eb6f2c', runners: ['nullius'], origin: 'official', scored: 'Token F1' },
    { key: 'longmemeval', title: 'LongMemEval', category: 'Memory', tasks: '500 each', needs: ['feature.memory/v1'], upstream: 'xiaowu0162/LongMemEval', pin: '9e0b455', runners: ['nullius'], origin: 'official', scored: 'GPT-4o judge' },
  ];

  const UNITS = {
    gsm8k: '1,319 problems', humaneval: '164 problems', 'swe-bench-verified': '500 tasks',
    'tau3-bench': '375 catalogue tasks; alternative workflows overlap',
    'terminal-bench': 'Harbor: 89 tasks; standard subsets: 8 or 53 tasks',
    locomo: '10 conversations · 1,540 scored questions', longmemeval: '500 questions per dataset variant',
  };
  BENCHMARKS.forEach(b => {
    const saved = VERIFIED.benchmarks.find(v => v.key === b.key);
    b.units = UNITS[b.key]; b.upstream = saved.source.replace('https://github.com/', '');
    b.pin = saved.pin.slice(0, 7); b.version = saved.version;
    b.datasets = saved.datasets; b.checks = VERIFIED.benchmarkChecks[b.key];
    if (b.key === 'humaneval') b.scored = 'Upstream tests';
    delete b.tasks; delete b.proofs;
  });
  const LOGO = {codex:'codex',goose:'goose',opencode:'opencode','terminus-2':'harbor','mini-swe-agent':'princeton',jiuwenswarm:'jiuwen'};
  const AGENTS = VERIFIED.agents.map(a => ({...a, logo: LOGO[a.key]}));
  // Memory examples are not promoted as production integrations in this baseline.
  const FEATURES = [];

  const refusalReasons = (bench, other) => VERIFIED.compatibility[bench.key]?.[other.key] ?? ['No compatibility record in this baseline'];
  const fits = (bench, other) => refusalReasons(bench, other).length === 0;
  const isFeatureBench = b => !!b.needs && b.needs.every(p => p.startsWith('feature.'));

  return {
    COUNTS: { benchmarks: BENCHMARKS.length, onStandard: BENCHMARKS.length, agents: AGENTS.length, kits: PORTS.length, ports: PORTS.length, runners: 2, bothWays: 3 },
    SOURCE: {schema: VERIFIED.schema, commit: VERIFIED.nulliusCommit, channel: VERIFIED.channel},
    VERIFIED, PORTS, BROWSER, BENCHMARKS, AGENTS, FEATURES, fits, refusalReasons, isFeatureBench,
    RUNNERS: [
      { key: 'nullius', label: 'Nullius', summary: 'Any agent or feature that proved the ports a benchmark needs, over ACP, MCP and the relay; or the benchmark’s own scripts as published, its Original setup.' },
      { key: 'harbor', label: 'Harbor', summary: 'Task directories in containers, run by Harbor’s agents, with the oracle and nop bracket. Each recipe pins its Harbor.' },
    ],
    // the prompt the Add dialog writes (app/nullius/standard/howto.py), for the agent chapter 1 adds
    PROMPT_AGENT: [
      'Add the agent "JiuwenSwarm" to Nullius through the Nullius standard.',
      'Source: https://github.com/openJiuwen-ai/jiuwenswarm',
      'Description: openJiuwen’s agent.',
      '',
      'Work from the root of the Nullius repository. If you have skills, run /import-agent; otherwise',
      'read .claude/skills/import-agent/SKILL.md and follow it, with docs/standard.md and AGENTS.md.',
      'Use what the agent itself provides (its own ACP support or a maintained adapter, its own CLI,',
      'pinned versions); re-implement nothing of it. If something needs code of our own, stop and tell me',
      'what and why before writing it.',
      'Declare the settings other agents declare (reasoning_effort) when it has them. Ask me before',
      'running the agent unsandboxed on this machine. Report decision first: fits or not, ports proven,',
      'settings proven, what you could not do.',
    ],
    SKILLS: { benchmark: '/import-benchmark', standard: '/import-standard', agent: '/import-agent', feature: '/import-feature' },
    QUICKSTART: ['git clone https://github.com/thinkflowlab/nullius.git', 'cd nullius', 'uv run --with-requirements app/requirements.txt app/app.py --no-debug'],
    REPO: 'https://github.com/thinkflowlab/nullius',
    DOCS: 'https://thinkflowlab.ai/nullius/docs/',
    MOTTO: ['Nullius in verba.', 'Take nobody’s word for it.'],
  };
})();
