/* Generated from the explicitly pinned main commit; see the website README. */
window.NULLIUS_PRODUCT_FACTS = {
  "schema": 1,
  "nulliusCommit": "d1c14a18628e9a602ba84db3c2df387188283845",
  "channel": "main",
  "agents": [
    {
      "key": "codex",
      "label": "Codex",
      "version": "2.2.2",
      "versions": [
        "2.2.2",
        "0.16.0"
      ],
      "via": "ACP",
      "summary": "OpenAI's coding agent.",
      "offers": [
        "agent.task/v1",
        "agent.workspace/v1",
        "agent.tools/v1",
        "agent.conversation/v1"
      ],
      "proven": {
        "agent.task/v1": {
          "passed": "3/3",
          "version": "2.2.2",
          "skills": []
        },
        "agent.workspace/v1": {
          "passed": "2/2",
          "version": "2.2.2",
          "skills": []
        },
        "agent.conversation/v1": {
          "passed": "2/2",
          "version": "2.2.2",
          "skills": []
        },
        "agent.tools/v1": {
          "passed": "2/2",
          "version": "2.2.2",
          "skills": [
            "decoys",
            "chain",
            "retry"
          ]
        }
      }
    },
    {
      "key": "goose",
      "label": "Goose",
      "version": "1.53.0",
      "versions": [
        "1.53.0"
      ],
      "via": "ACP",
      "summary": "The AAIF's open-source agent, formerly Block's.",
      "offers": [
        "agent.task/v1",
        "agent.workspace/v1",
        "agent.tools/v1",
        "agent.conversation/v1"
      ],
      "proven": {
        "agent.workspace/v1": {
          "passed": "2/2",
          "version": "1.53.0",
          "skills": []
        },
        "agent.task/v1": {
          "passed": "3/3",
          "version": "1.53.0",
          "skills": []
        },
        "agent.tools/v1": {
          "passed": "2/2",
          "version": "1.53.0",
          "skills": [
            "decoys",
            "chain",
            "retry"
          ]
        },
        "agent.conversation/v1": {
          "passed": "2/2",
          "version": "1.53.0",
          "skills": []
        }
      }
    },
    {
      "key": "jiuwenswarm",
      "label": "JiuwenSwarm",
      "version": "0.2.7",
      "versions": [
        "0.2.7"
      ],
      "via": "ACP",
      "summary": "openJiuwen's agent.",
      "offers": [
        "agent.task/v1",
        "agent.workspace/v1",
        "agent.tools/v1",
        "agent.conversation/v1"
      ],
      "proven": {
        "agent.task/v1": {
          "passed": "3/3",
          "version": "0.2.7",
          "skills": []
        },
        "agent.conversation/v1": {
          "passed": "2/2",
          "version": "0.2.7",
          "skills": []
        },
        "agent.workspace/v1": {
          "passed": "2/2",
          "version": "0.2.7",
          "skills": []
        },
        "agent.tools/v1": {
          "passed": "2/2",
          "version": "0.2.7",
          "skills": [
            "decoys",
            "chain",
            "retry"
          ]
        }
      }
    },
    {
      "key": "mini-swe-agent",
      "label": "mini-swe-agent",
      "version": "2.4.6",
      "versions": [
        "2.4.6"
      ],
      "via": "a command",
      "summary": "Princeton's 100-line agent, bash only.",
      "offers": [
        "agent.workspace/v1"
      ],
      "proven": {
        "agent.workspace/v1": {
          "passed": "2/2",
          "version": "2.4.6",
          "skills": []
        }
      }
    },
    {
      "key": "opencode",
      "label": "OpenCode",
      "version": "1.18.35",
      "versions": [
        "1.18.35"
      ],
      "via": "ACP",
      "summary": "The open-source terminal coding agent.",
      "offers": [
        "agent.task/v1",
        "agent.workspace/v1",
        "agent.tools/v1",
        "agent.conversation/v1"
      ],
      "proven": {
        "agent.task/v1": {
          "passed": "3/3",
          "version": "1.18.35",
          "skills": []
        },
        "agent.workspace/v1": {
          "passed": "2/2",
          "version": "1.18.35",
          "skills": []
        },
        "agent.tools/v1": {
          "passed": "2/2",
          "version": "1.18.35",
          "skills": [
            "decoys",
            "chain",
            "retry"
          ]
        },
        "agent.conversation/v1": {
          "passed": "2/2",
          "version": "1.18.35",
          "skills": []
        }
      }
    },
    {
      "key": "terminus-2",
      "label": "Terminus 2",
      "version": "0.24.0",
      "versions": [
        "0.24.0"
      ],
      "via": "a command",
      "summary": "Harbor's own terminal agent, the one Terminal-Bench publishes its scores with: a model typing into a tmux pane, one shell at a time. Answers in the workspace, never in a message; in a task's own container it needs tmux already in the image.",
      "offers": [
        "agent.workspace/v1"
      ],
      "proven": {
        "agent.workspace/v1": {
          "passed": "2/2",
          "version": "0.24.0",
          "skills": []
        }
      }
    }
  ],
  "benchmarks": [
    {
      "key": "gsm8k",
      "version": "",
      "source": "https://github.com/openai/grade-school-math",
      "pin": "3101c7d5072418e28b9008a6636bde82a006892c",
      "datasets": [
        {
          "id": "test",
          "label": "GSM8K test",
          "units": 1319
        }
      ]
    },
    {
      "key": "humaneval",
      "version": "2",
      "source": "https://github.com/openai/human-eval",
      "pin": "6d43fb980f9fee3c892a914eda09951f772ad10d",
      "datasets": [
        {
          "id": "humaneval",
          "label": "HumanEval",
          "units": 164
        }
      ]
    },
    {
      "key": "locomo",
      "version": "3",
      "source": "https://github.com/snap-research/locomo",
      "pin": "3eb6f2c585f5e1699204e3c3bdf7adc5c28cb376",
      "datasets": [
        {
          "id": "locomo10",
          "label": "LoCoMo-10",
          "units": 1540
        }
      ]
    },
    {
      "key": "longmemeval",
      "version": "4",
      "source": "https://github.com/xiaowu0162/LongMemEval",
      "pin": "9e0b455f4ef0e2ab8f2e582289761153549043fc",
      "datasets": [
        {
          "id": "longmemeval_s",
          "label": "LongMemEval-S · cleaned",
          "units": 500
        },
        {
          "id": "longmemeval_m",
          "label": "LongMemEval-M · cleaned",
          "units": 500
        },
        {
          "id": "longmemeval_oracle",
          "label": "LongMemEval · evidence sessions only",
          "units": 500
        },
        {
          "id": "longmemeval_s_original",
          "label": "LongMemEval-S · as first released",
          "units": 500
        },
        {
          "id": "longmemeval_m_original",
          "label": "LongMemEval-M · as first released",
          "units": 500
        }
      ]
    },
    {
      "key": "swe-bench-verified",
      "version": "",
      "source": "https://github.com/SWE-bench/SWE-bench",
      "pin": "87ab1f6ced28f75ba73ca899dc759b019310944a",
      "datasets": [
        {
          "id": "verified",
          "label": "SWE-bench Verified",
          "units": 500
        }
      ]
    },
    {
      "key": "tau3-bench",
      "version": "",
      "source": "https://github.com/sierra-research/tau2-bench",
      "pin": "fc0055dc4e0a316c3f83133267fbd6faaa770992",
      "datasets": [
        {
          "id": "airline",
          "label": "Airline",
          "units": 50
        },
        {
          "id": "retail",
          "label": "Retail",
          "units": 114
        },
        {
          "id": "telecom",
          "label": "Telecom",
          "units": 114
        },
        {
          "id": "telecom-workflow",
          "label": "Telecom (workflow policy)",
          "units": 114
        },
        {
          "id": "banking_knowledge",
          "label": "Banking knowledge",
          "units": 97
        }
      ]
    },
    {
      "key": "terminal-bench",
      "version": "2",
      "source": "https://github.com/laude-institute/terminal-bench-2",
      "pin": "2fd12b88aafdd04a52c298e3940bcb189f9766d6",
      "datasets": [
        {
          "id": "small",
          "label": "Eight tasks that build fast",
          "units": 8
        },
        {
          "id": "offline",
          "label": "Every task whose reference solution downloads nothing",
          "units": 53
        }
      ]
    }
  ],
  "compatibility": {
    "gsm8k": {
      "codex": [],
      "goose": [],
      "jiuwenswarm": [],
      "mini-swe-agent": [
        "needs agent.task/v1 (One prompt in, one turn; the answer is the agent's final message.), which mini-swe-agent does not offer"
      ],
      "opencode": [],
      "terminus-2": [
        "needs agent.task/v1 (One prompt in, one turn; the answer is the agent's final message.), which Terminus 2 does not offer"
      ]
    },
    "humaneval": {
      "codex": [],
      "goose": [],
      "jiuwenswarm": [],
      "mini-swe-agent": [],
      "opencode": [],
      "terminus-2": []
    },
    "locomo": {
      "codex": [
        "LoCoMo takes a feature, and Codex is an agent"
      ],
      "goose": [
        "LoCoMo takes a feature, and Goose is an agent"
      ],
      "jiuwenswarm": [
        "LoCoMo takes a feature, and JiuwenSwarm is an agent"
      ],
      "mini-swe-agent": [
        "LoCoMo takes a feature, and mini-swe-agent is an agent"
      ],
      "opencode": [
        "LoCoMo takes a feature, and OpenCode is an agent"
      ],
      "terminus-2": [
        "LoCoMo takes a feature, and Terminus 2 is an agent"
      ]
    },
    "longmemeval": {
      "codex": [
        "LongMemEval takes a feature, and Codex is an agent"
      ],
      "goose": [
        "LongMemEval takes a feature, and Goose is an agent"
      ],
      "jiuwenswarm": [
        "LongMemEval takes a feature, and JiuwenSwarm is an agent"
      ],
      "mini-swe-agent": [
        "LongMemEval takes a feature, and mini-swe-agent is an agent"
      ],
      "opencode": [
        "LongMemEval takes a feature, and OpenCode is an agent"
      ],
      "terminus-2": [
        "LongMemEval takes a feature, and Terminus 2 is an agent"
      ]
    },
    "swe-bench-verified": {
      "codex": [],
      "goose": [],
      "jiuwenswarm": [],
      "mini-swe-agent": [],
      "opencode": [],
      "terminus-2": []
    },
    "tau3-bench": {
      "codex": [],
      "goose": [],
      "jiuwenswarm": [],
      "mini-swe-agent": [
        "needs agent.tools/v1 (The agent calls the tools of the MCP servers given to its session.), which mini-swe-agent does not offer",
        "needs agent.conversation/v1 (Several prompts in one session, each answered in its own turn, the earlier ones remembered.), which mini-swe-agent does not offer"
      ],
      "opencode": [],
      "terminus-2": [
        "needs agent.tools/v1 (The agent calls the tools of the MCP servers given to its session.), which Terminus 2 does not offer",
        "needs agent.conversation/v1 (Several prompts in one session, each answered in its own turn, the earlier ones remembered.), which Terminus 2 does not offer"
      ]
    },
    "terminal-bench": {
      "codex": [],
      "goose": [],
      "jiuwenswarm": [],
      "mini-swe-agent": [],
      "opencode": [],
      "terminus-2": []
    }
  },
  "judgeChoices": {
    "agent_error": "The agent acted wrongly: a misunderstanding, a wrong or missing action, a bad final answer",
    "environment_error": "The task environment failed: a tool, a container, a missing dependency, a crash outside the agent",
    "rate_limit_or_timeout": "A model rate limit, an API error or a timeout ended the attempt",
    "task_ambiguous": "The instruction is unclear or contradictory; a correct answer is not defined",
    "verifier_disagrees": "The agent did what was asked but the verifier scored it as a failure",
    "not_a_failure": "The trial did in fact reach the goal",
    "other": "A cause outside this list: none of the options above describes what happened"
  },
  "benchmarkChecks": {
    "gsm8k": {
      "test": {
        "units": {
          "units": 1319,
          "passed": "1319 ids, the same twice, unique"
        },
        "leak": {
          "units": 1319,
          "looked_for": 1319,
          "short": 0,
          "passed": "1319/1319"
        },
        "nop": {
          "passed": "0/1319",
          "value": 0.0,
          "expect": {
            "at_most": 0.0
          },
          "units": 1319
        },
        "oracle": {
          "passed": "1319/1319",
          "value": 1.0,
          "expect": {
            "at_least": 1.0
          },
          "units": 1319
        }
      }
    },
    "humaneval": {
      "humaneval": {
        "units": {
          "units": 164,
          "passed": "164 ids, the same twice, unique"
        },
        "leak": {
          "units": 164,
          "looked_for": 163,
          "short": 1,
          "passed": "164/164"
        },
        "nop": {
          "passed": "0/164",
          "value": 0.0,
          "expect": {
            "at_most": 0.0
          },
          "units": 164
        },
        "oracle": {
          "passed": "164/164",
          "value": 1.0,
          "expect": {
            "at_least": 1.0
          },
          "units": 164
        }
      }
    },
    "locomo": {},
    "longmemeval": {},
    "swe-bench-verified": {
      "verified": {
        "units": {
          "units": 500,
          "passed": "500 ids, the same twice, unique"
        },
        "leak": {
          "units": 2,
          "looked_for": 0,
          "short": 0,
          "passed": "2/2"
        },
        "nop": {
          "passed": "0/2",
          "value": 0.0,
          "expect": {
            "at_most": 0.0
          },
          "units": 2
        },
        "oracle": {
          "passed": "2/2",
          "value": 1.0,
          "expect": {
            "at_least": 1.0
          },
          "units": 2
        }
      }
    },
    "tau3-bench": {
      "airline": {
        "units": {
          "units": 50,
          "passed": "50 ids, the same twice, unique"
        },
        "leak": {
          "units": 50,
          "looked_for": 46,
          "short": 4,
          "passed": "50/50"
        },
        "nop": {
          "passed": "0/50",
          "value": 0.0,
          "expect": {
            "at_most": 0.0
          },
          "units": 50
        },
        "oracle": {
          "passed": "50/50",
          "value": 1.0,
          "expect": {
            "at_least": 1.0
          },
          "units": 50
        }
      },
      "retail": {
        "units": {
          "units": 114,
          "passed": "114 ids, the same twice, unique"
        },
        "leak": {
          "units": 114,
          "looked_for": 97,
          "short": 17,
          "passed": "114/114"
        },
        "nop": {
          "passed": "0/114",
          "value": 0.0,
          "expect": {
            "at_most": 0.0
          },
          "units": 114
        },
        "oracle": {
          "passed": "114/114",
          "value": 1.0,
          "expect": {
            "at_least": 1.0
          },
          "units": 114
        }
      },
      "telecom": {
        "units": {
          "units": 114,
          "passed": "114 ids, the same twice, unique"
        },
        "leak": {
          "units": 114,
          "looked_for": 114,
          "short": 0,
          "passed": "114/114"
        },
        "nop": {
          "passed": "0/114",
          "value": 0.0,
          "expect": {
            "at_most": 0.0
          },
          "units": 114
        },
        "oracle": {
          "passed": "114/114",
          "value": 1.0,
          "expect": {
            "at_least": 1.0
          },
          "units": 114
        }
      },
      "banking_knowledge": {
        "units": {
          "units": 97,
          "passed": "97 ids, the same twice, unique"
        },
        "leak": {
          "units": 97,
          "looked_for": 97,
          "short": 0,
          "passed": "97/97"
        },
        "nop": {
          "passed": "0/97",
          "value": 0.0,
          "expect": {
            "at_most": 0.0
          },
          "units": 97
        },
        "oracle": {
          "passed": "97/97",
          "value": 1.0,
          "expect": {
            "at_least": 1.0
          },
          "units": 97
        }
      },
      "telecom-workflow": {
        "units": {
          "units": 114,
          "passed": "114 ids, the same twice, unique"
        },
        "leak": {
          "units": 114,
          "looked_for": 114,
          "short": 0,
          "passed": "114/114"
        },
        "nop": {
          "passed": "0/114",
          "value": 0.0,
          "expect": {
            "at_most": 0.0
          },
          "units": 114
        },
        "oracle": {
          "passed": "114/114",
          "value": 1.0,
          "expect": {
            "at_least": 1.0
          },
          "units": 114
        }
      }
    },
    "terminal-bench": {}
  }
};
