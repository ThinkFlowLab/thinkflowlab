/* What the website may say about Nullius, as main has it (catalogue,
   `cli list`, docs/standard.md and the Supported pages, read at d090cfcd on
   2026-10-25). Every page draws its catalogue, its ports and its pairs from
   here, so the five concepts say the same true things. Numbers a page invents
   to illustrate a run are its own, and are marked illustrative there.

   Left out on purpose: one memory of the catalogue that the website does not
   name. The counts below still count it. JiuwenSwarm is not in AGENTS: the
   page adds it itself, in chapter 1, from the catalogue's record. */
window.NULLIUS_FACTS = (() => {
  const PORTS = [
    { id: 'agent.task/v1', name: 'One task', what: 'One prompt in, one turn; the answer is the agent’s final message.', kit: 'Reply with one exact word', checks: 3 },
    { id: 'agent.workspace/v1', name: 'Workspace files', what: 'The session’s working directory is the unit’s workspace; the agent reads and writes files there.', kit: 'Write a file; fix a one-line bug so a test passes', checks: 2 },
    { id: 'agent.tools/v1', name: 'MCP tools', what: 'The agent calls the tools of the MCP servers given to its session.', kit: 'Twenty tools of a small shipping office: two basic checks, three skills', checks: 5,
      skills: { decoys: 'chooses the right tool among similar ones', chain: 'feeds one tool’s answer into the next, three times over', retry: 'reads a tool’s error and calls it again, corrected' } },
    { id: 'agent.conversation/v1', name: 'Conversation', what: 'Several prompts in one session, each answered in its own turn, the earlier ones remembered.', kit: 'Turn 2 asks for what turn 1 said', checks: 2 },
    { id: 'feature.memory/v1', name: 'Memory', what: 'add a session, then recall for a question: the memory gives back what it kept.', kit: 'Six sessions, one fact among distractors: the recall must carry it', checks: 2 },
  ];
  const BROWSER = { id: 'agent.browser/v1', name: 'Browser', what: 'A browser, through an MCP server Nullius starts.', kit: null };
  const FOUR = ['agent.task/v1', 'agent.workspace/v1', 'agent.tools/v1', 'agent.conversation/v1'];

  // the benchmarks: what each needs of an agent or a feature, the upstream it runs at a pin, what runs it.
  // Every one is official and every one runs on the standard; three run with Harbor as well.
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

  // the agents the website draws, each with its mark (`logo`, a key of landing-logos.js); the example agent is not drawn
  const AGENTS = [
    { key: 'codex', label: 'Codex', version: '2.2.2', via: 'ACP', logo: 'codex', offers: FOUR, skills: ['decoys', 'chain', 'retry'], summary: 'OpenAI’s Codex, driven over ACP through its codex-acp adapter. Two versions in the catalogue, each with its own proofs.' },
    { key: 'goose', label: 'Goose', version: '1.53.0', via: 'ACP', logo: 'goose', offers: FOUR, skills: ['decoys', 'chain', 'retry'], summary: 'The AAIF’s open-source agent, formerly Block’s, driven over ACP by its own goose acp.' },
    { key: 'opencode', label: 'OpenCode', version: '1.18.35', via: 'ACP', logo: 'opencode', offers: FOUR, skills: ['decoys', 'chain', 'retry'], summary: 'OpenCode, the open-source terminal coding agent, driven over its own ACP server.',
      proven: { 'agent.task/v1': '3/3', 'agent.workspace/v1': '2/2', 'agent.tools/v1': '2/2', 'agent.conversation/v1': '2/2' } },
    { key: 'terminus-2', label: 'Terminus 2', version: '0.24.0', via: 'a command', logo: 'harbor', offers: ['agent.workspace/v1'], skills: [], summary: 'Harbor’s own terminal agent, the one Terminal-Bench publishes its scores with: a model typing into a tmux pane, one shell at a time.' },
    { key: 'mini-swe-agent', label: 'mini-swe-agent', version: '2.4.6', via: 'a command', logo: 'princeton', offers: ['agent.workspace/v1'], skills: [], summary: 'Princeton’s 100-line agent, bash only, no tools of its own: run as a command on the task.' },
  ];
  // the two memories of the catalogue are not drawn: one is an example, the other is not named here
  const FEATURES = [];

  const fits = (bench, other) => !!bench.needs && bench.needs.every(p => other.offers.includes(p));
  const isFeatureBench = b => !!b.needs && b.needs.every(p => p.startsWith('feature.'));

  return {
    COUNTS: { benchmarks: 7, onStandard: 7, agents: 7, features: 2, kits: 5, ports: 5, runners: 2, bothWays: 3 },
    PORTS, BROWSER, BENCHMARKS, AGENTS, FEATURES, fits, isFeatureBench,
    RUNNERS: [
      { key: 'nullius', label: 'Nullius', summary: 'Any agent or feature that proved the ports a benchmark needs, over ACP, MCP and the relay; or the benchmark’s own scripts as published, its Original setup.' },
      { key: 'harbor', label: 'Harbor', summary: 'Task directories in containers, run by Harbor’s agents, with the oracle and nop bracket. Each recipe pins its Harbor.' },
    ],
    // how a benchmark on the standard runs (docs/standard.md, "Setups")
    SETUPS: [
      { key: 'original', label: 'As published', what: 'The upstream’s own answerer, prompts, settings and scorer, with the paper’s models. The only run that compares with the paper.' },
      { key: 'model', label: 'As published, your model', what: 'The same pipeline, any model in the place of one of the paper’s.' },
      { key: 'yours', label: 'Your agent or feature', what: 'It, through its port; the upstream around it.' },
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
    QUICKSTART: ['git clone https://github.com/agtai/nullius.git', 'cd nullius', 'uv run --with-requirements app/requirements.txt app/app.py --no-debug'],
    REPO: 'https://github.com/agtai/nullius',
    DOCS: 'https://thinkflowlab.ai/nullius/docs/',
    STARS: 0,   // shown until GitHub answers with the live count (it cannot while the repository is private)
    MOTTO: ['Nullius in verba.', 'Take nobody’s word for it.'],
  };
})();
