/* Figures for the Skydive post: the request clock and the stream players. */
(() => {
  "use strict";

  // ponytail: indicative values, not a benchmark run; replace with the run's output before publishing.
  const RESULTS = {
    run: "indicative, not measured", // always a string: "indicative, ..." or the run, e.g. "2027-01-12, MacBook Air M5"
    wordToActionS: 0.33,    // deciding word to its action, median, seconds
    firstActionS: 0.33,     // end of speech to first action after it, median, seconds
    clicksPerMin: 312,      // correct clicks a minute on the grid test
    reactionMs: 186,        // screen change to click, mean
    clickAccuracyPct: 99.1, // clicks on target
    taskSuccessPct: 100,    // the v2 live desktop tasks
    pauseMs: 80,            // speech start to hands paused
    speechOutMs: 420,       // end of speech to first spoken audio
    framesPerS: 30,         // frames a second the fast layer reads
    staleClickPct: 0.7      // clicks on a position the target has left
  };
  const INDICATIVE = RESULTS.run.startsWith("indicative");
  const UNITS = {
    wordToActionS: " s", firstActionS: " s", clicksPerMin: " a minute", reactionMs: " ms", clickAccuracyPct: "%",
    taskSuccessPct: "%", pauseMs: " ms", speechOutMs: " ms", framesPerS: " a second", staleClickPct: "%"
  };

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const seq = (from, to, step) => {
    const out = [];
    for (let t = from; t <= to + 1e-9; t += step) out.push(+t.toFixed(3));
    return out;
  };
  const stillMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const wideScreen = window.matchMedia("(min-width: 960px)");

  /* ---------- The request clock ---------- */

  const CLOCK_SECONDS = 8;
  const SPEECH_END = 2;
  const TARGET_WINDOW = 0.5;
  // The request on the clock, and the words that decide each of its two steps.
  const REQUEST = "“Open Mail, archive the newsletters”";
  const DECIDING = [[0.6, "“Mail”"], [2, "“newsletters”"]];

  function measuredRow() {
    const { firstActionS: first, clicksPerMin: pace } = RESULTS;
    if (first === null || pace === null) {
      return { name: "openSkydive v3", note: "no run yet", empty: "The measured run goes here" };
    }
    const start = SPEECH_END + first;
    const early = RESULTS.wordToActionS === null ? [] : [DECIDING[0][0] + RESULTS.wordToActionS];
    return {
      name: "openSkydive v3",
      note: RESULTS.run,
      seeBand: [0, CLOCK_SECONDS],
      [INDICATIVE ? "hollow" : "act"]: early.concat([start], seq(start + 60 / pace, CLOCK_SECONDS, 60 / pace))
    };
  }

  const ROWS = {
    v1: { name: "openSkydive v1", note: "2.5 s per step, measured", see: [2, 4.5, 7], act: [4.5, 7] },
    v2: { name: "openSkydive v2", note: "2.8 s to plan, then 147 clicks a minute", see: [2], seeBand: [4.8, 8], act: seq(5.2, 8, 0.41) },
    opensky: { name: "opensky", note: "first action measured, pace estimated", see: seq(0, 8, 1), range: [2.91, 3.58], act: [3.26], hollow: seq(4.76, 8, 1.5) },
    freefall: { name: "freefall", note: "simulated delays, pace estimated", see: [2].concat(seq(3.4, 8, 1.5)), range: [3.19, 3.66], hollow: [3.4].concat(seq(4.9, 8, 1.5)) },
    doppio: { name: "Doppio", note: "486 ms, their number; pace estimated", see: [2].concat(seq(2.49, 8, 1)), act: [2.49], hollow: seq(3.49, 8, 1) },
    sglive: { name: "SGLive", note: "measured on its own hardware", see: [2.8].concat(seq(3.5, 8, 0.467)), range: [2.74, 3.33], act: [3.03].concat(seq(3.5, 8, 0.467)) },
    skydive: { name: "Skydive", note: "our model of it; pace unconfirmed", seeBand: [0, 8], hollow: [0.9], actBand: [2.25, 8] },
    v3: { name: "openSkydive v3, target", note: "0.35 s after each deciding word", seeBand: [0, 8], hollow: [0.95].concat(seq(2.35, 8, 0.2)) },
    measured: measuredRow()
  };

  function rowMarks(row, sx, ys, ya) {
    let o = "";
    const mark = (t, body) => `<g class="sd-m" style="--t:${t}">${body}</g>`;
    const band = (span, cls, y, h, rx) =>
      `<rect class="sd-band ${cls}" style="--t:${span[0]};--d:${span[1] - span[0]}" x="${sx(span[0])}" y="${y}" width="${sx(span[1]) - sx(span[0])}" height="${h}" rx="${rx}"/>`;
    if (row.seeBand) o += band(row.seeBand, "sd-seeband", ys - 5, 10, 2);
    (row.see || []).forEach((t) => { o += mark(t, `<line class="sd-see" x1="${sx(t)}" y1="${ys - 7}" x2="${sx(t)}" y2="${ys + 7}"/>`); });
    if (row.actBand) o += band(row.actBand, "sd-actband", ya - 6, 12, 6);
    if (row.range) {
      const [a, b] = row.range;
      o += mark(a, `<line class="sd-range" x1="${sx(a)}" y1="${ya}" x2="${sx(b)}" y2="${ya}"/><line class="sd-range" x1="${sx(a)}" y1="${ya - 5}" x2="${sx(a)}" y2="${ya + 5}"/><line class="sd-range" x1="${sx(b)}" y1="${ya - 5}" x2="${sx(b)}" y2="${ya + 5}"/>`);
    }
    (row.act || []).forEach((t) => { o += mark(t, `<circle class="sd-act" cx="${sx(t)}" cy="${ya}" r="4.2"/>`); });
    (row.hollow || []).forEach((t) => { o += mark(t, `<circle class="sd-acthollow" cx="${sx(t)}" cy="${ya}" r="3.8"/>`); });
    return o;
  }

  /* Draws the clock at the container's pixel width, so the text keeps its size. */
  function clockSvg(width, keys) {
    const wide = width >= 620;
    const labelW = wide ? 250 : 0;
    const x0 = labelW + 44;
    const x1 = width - 14;
    const sx = (t) => +(x0 + ((x1 - x0) * t) / CLOCK_SECONDS).toFixed(1);
    const top = 74;
    const rowH = wide ? 50 : 70;
    const bottom = top + keys.length * rowH;
    const height = bottom + 24;
    let o = "";
    o += `<rect class="sd-targetzone" x="${sx(SPEECH_END)}" y="${top - 6}" width="${sx(SPEECH_END + TARGET_WINDOW) - sx(SPEECH_END)}" height="${bottom - top + 6}"/>`;
    o += `<text class="sd-targett" x="${sx(SPEECH_END + TARGET_WINDOW / 2)}" y="${bottom + 16}" text-anchor="middle">target: first action in 0.5 s</text>`;
    o += `<rect class="sd-speak" x="${sx(0)}" y="4" width="${sx(SPEECH_END) - sx(0)}" height="22" rx="5"/><text class="sd-speakt" x="${sx(SPEECH_END / 2)}" y="19" text-anchor="middle">${wide ? "You speak" : "You"}</text>`;
    if (wide) o += `<text class="sd-note" x="${sx(SPEECH_END) + 8}" y="19">${esc(REQUEST)}</text>`;
    DECIDING.forEach(([t, word], i) => {
      o += `<line class="sd-decide" x1="${sx(t)}" y1="26" x2="${sx(t)}" y2="${bottom}"/>`;
      o += `<text class="sd-decidet" x="${sx(t)}" y="40" text-anchor="${i === DECIDING.length - 1 ? "start" : "middle"}">${esc(word)}</text>`;
    });
    for (let s = 0; s <= CLOCK_SECONDS; s++) {
      o += `<line class="sd-axis" x1="${sx(s)}" y1="${top - 8}" x2="${sx(s)}" y2="${bottom}"/>`;
      if (wide || s % 2 === 0) o += `<text class="sd-sec" x="${sx(s)}" y="${top - 12}" text-anchor="middle">${s} s</text>`;
    }
    keys.forEach((key, i) => {
      const row = ROWS[key];
      const y = top + i * rowH;
      const ys = y + (wide ? 16 : 36);
      const ya = ys + 20;
      o += `<g class="sd-row" data-key="${key}" data-y="${y}" data-h="${rowH}">`;
      o += `<rect class="sd-bg" x="0" y="${y + 1}" width="${width}" height="${rowH - 2}" rx="4"/>`;
      o += `<line class="sd-rule" x1="0" y1="${y}" x2="${width}" y2="${y}"/>`;
      if (wide) {
        o += `<text class="sd-name" x="8" y="${y + 21}">${esc(row.name)}</text><text class="sd-note" x="8" y="${y + 38}">${esc(row.note)}</text>`;
      } else {
        o += `<text class="sd-name" x="4" y="${y + 18}">${esc(row.name)}</text>`;
      }
      if (row.empty) {
        o += `<rect class="sd-empty" x="${sx(0)}" y="${ys - 9}" width="${x1 - sx(0)}" height="${ya - ys + 18}" rx="5"/><text class="sd-note" x="${sx(0) + 10}" y="${ys + 14}">${esc(row.empty)}</text>`;
      } else {
        o += `<text class="sd-track" x="${x0 - 9}" y="${ys + 4}" text-anchor="end">sees</text><text class="sd-track" x="${x0 - 9}" y="${ya + 4}" text-anchor="end">acts</text>`;
        o += rowMarks(row, sx, ys, ya);
      }
      o += "</g>";
    });
    o += `<line class="sd-head" x1="${x0}" x2="${x0}" y1="${top}" y2="${top + rowH}" style="--span:${x1 - x0}px"/>`;
    return `<svg class="sd-clocksvg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Indicative timeline of one spoken request for each system: when a model looks at the screen and when an action lands.">${o}</svg>`;
  }

  function replay(el, cls) {
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
  }

  function showRows(host, shown, focus) {
    host.querySelectorAll(".sd-row").forEach((g) => {
      const key = g.dataset.key;
      g.classList.toggle("shown", shown.includes(key));
      g.classList.toggle("focus", key === focus);
      if (key !== focus) g.classList.remove("play");
    });
    const head = host.querySelector(".sd-head");
    const focused = focus && host.querySelector(`.sd-row[data-key="${focus}"]`);
    head.classList.remove("play");
    if (!focused || stillMotion.matches) return;
    head.setAttribute("y1", focused.dataset.y);
    head.setAttribute("y2", +focused.dataset.y + +focused.dataset.h);
    replay(focused, "play");
    replay(head, "play");
  }

  /* A chart with every row visible and no playback. */
  function staticClock(root) {
    const keys = root.dataset.keys.split(",");
    const host = root.querySelector(".sd-clock");
    if (!host) throw new Error("A [data-sd-clock] figure needs a .sd-clock child");
    const draw = () => {
      host.innerHTML = clockSvg(host.clientWidth, keys);
      showRows(host, keys, null);
    };
    draw();
    new ResizeObserver(draw).observe(host);
  }

  /* The scroll story: the chart stays in view while the steps scroll past it. */
  function scrollClock(root) {
    const host = root.querySelector(".sd-clock");
    const steps = [...root.querySelectorAll(".sd-step")];
    const keys = steps.map((s) => s.dataset.key).filter(Boolean);
    let active = -1;
    let width = 0;

    const render = () => {
      const upTo = steps.slice(0, active + 1).map((s) => s.dataset.key).filter(Boolean);
      const focus = active >= 0 ? steps[active].dataset.key || null : null;
      // On a narrow screen the pinned chart has room for one row: the step's own.
      const drawn = wideScreen.matches ? keys : focus ? [focus] : [];
      if (!wideScreen.matches || host.clientWidth !== width || !host.firstChild) {
        width = host.clientWidth;
        host.innerHTML = clockSvg(width, drawn);
      }
      showRows(host, wideScreen.matches ? upTo : drawn, focus);
      steps.forEach((s, i) => s.classList.toggle("active", i === active));
    };

    const watcher = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const index = steps.indexOf(entry.target);
        if (index === active) return;
        active = index;
        render();
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach((s) => watcher.observe(s));
    new ResizeObserver(() => { if (host.clientWidth !== width) { width = 0; render(); } }).observe(host);
    wideScreen.addEventListener("change", () => { width = 0; render(); });
    render();
  }

  /* ---------- The stream players ---------- */

  // The first sentence is named in each player's opening caption; it is too long for the lane.
  const SAY = [[0, 2, ""], [5, 5.8, "“Not that one”"]];

  const PLAYERS = {
    loop: {
      dur: 10,
      lanes: [
        { label: "Screen", sub: "one screenshot per step", type: "ticks", tone: "see", times: [2, 4.5, 7] },
        { label: "You", sub: "speech, turned to text", type: "wave", tone: "voice", spans: SAY },
        { label: "Model", sub: "one call per step", type: "blocks", tone: "model", spans: [[2, 4.5, "step 1"], [4.5, 7, "step 2"], [7, 9.5, "step 3"]] },
        { label: "Actions", sub: "one per step", type: "dots", tone: "act", times: [4.5, 9.5], late: [7] }
      ],
      cols: [
        [{ id: "in", tone: "io", k: "Input", title: "One screenshot and your words as text", text: "Taken when a step starts.", on: [[2, 2.4], [4.5, 4.9], [7, 7.4]] }],
        [{ id: "model", tone: "model", k: "Cloud model", title: "One call per step", text: "Reads the picture and writes one action. About 2.5 s.", on: [[2, 9.5]] }],
        [{ id: "driver", tone: "code", k: "Driver", title: "One action", text: "A click or a keystroke. Then the loop starts again.", on: [[4.5, 4.9], [7, 7.4], [9.5, 10]] }]
      ],
      links: ["picture and text", "one action"],
      captions: [
        [0, "You say “Open Mail, archive the newsletters”. The app turns your speech into text."],
        [2, "Step 1. One screenshot goes to the model, and the model takes about 2.5 s."],
        [4.5, "The first action lands, 2.5 s after you stopped speaking. Step 2 starts."],
        [5, "You speak again. The model is inside step 2 and takes no new input until it returns."],
        [7, "The action from step 2 lands. The model chose it before your second sentence."],
        [7.4, "Step 3 is the first call that reads your second sentence."],
        [9.5, "The corrected action lands, 3.7 s after you finished speaking."]
      ]
    },
    skydive: {
      dur: 10,
      lanes: [
        { label: "Screen", sub: "live video, rate not published", type: "band", tone: "see", spans: [[0, 10]] },
        { label: "You", sub: "audio, as it arrives", type: "wave", tone: "voice", spans: SAY },
        { label: "Model", sub: "one stream, no turns", type: "band", tone: "model", spans: [[0, 10]] },
        { label: "Actions", sub: "pace not confirmed", type: "dots", tone: "act", hollow: true, times: [0.9].concat(seq(2.25, 4.95, 0.2), seq(5.9, 10, 0.2)) }
      ],
      cols: [
        [{ id: "in", tone: "io", k: "Input", title: "Live desktop video and microphone audio", text: "Both arrive as streams.", on: [[0, 10]] }],
        [{ id: "model", tone: "model", k: "GPT-6.1 Terra", title: "One streaming model", text: "Takes frames and audio as they arrive and writes actions. It has no turns.", on: [[0, 10]] }],
        [{ id: "driver", tone: "code", k: "macOS", title: "Actions in your apps", text: "It also writes notes on the screen.", on: [[0.9, 1.1], [2.25, 5], [5.9, 10]] }]
      ],
      links: ["video and audio", "actions"],
      captions: [
        [0, "You say “Open Mail, archive the newsletters”. Audio and live video go into one model as they arrive."],
        [0.6, "“Mail” already decides the first step."],
        [0.9, "The model opens Mail while you are still speaking. OpenAI says it often starts early; the timing is our drawing."],
        [2.25, "“newsletters” decides the rest, and archiving starts. It keeps watching the screen while it acts."],
        [5, "You speak again. OpenAI says your input has priority and gives no number. The pause is our drawing."],
        [5.9, "The model continues with the corrected goal."]
      ]
    },
    v3: {
      dur: 10,
      lanes: [
        { label: "Screen", sub: "every changed frame", type: "band", tone: "see", spans: [[0, 10]] },
        { label: "You", sub: "audio, as it arrives", type: "wave", tone: "voice", spans: SAY },
        { label: "Words", sub: "live transcript, word by word", type: "ticks", tone: "voice", times: [0.25, 0.6, 0.9, 1.3, 1.5, 2, 5.25, 5.5, 5.8] },
        { label: "Agent voice", sub: "the live model talks", type: "wave", tone: "speak", spans: [[2.3, 3.2, "“Archiving them”"], [6.1, 7, "“Skipping that one”"]] },
        { label: "Actions", sub: "indicative timing", type: "dots", tone: "act", hollow: INDICATIVE, times: [0.93].concat(seq(2.33, 4.95, 0.2), seq(6.13, 10, 0.2)) }
      ],
      cols: [
        [{ id: "ears", tone: "io", k: "Ears", title: "Voice detector and live transcript", text: "On your machine. Turns audio into words as they arrive, and tells the gate the moment you start talking.", on: [[0, 2], [5, 5.8]] }],
        [
          { id: "fast", tone: "model", k: "Fast layer", title: "Acts on partial words and every changed frame", text: "A small decision model picks a step as soon as the words so far decide it. GUI-Actor-2B finds the target.", on: [[0.6, 1], [2, 4.95], [5.8, 10]] },
          { id: "live", tone: "model", k: "Live model", title: "Talks, off the click path", text: "Qwen3-Omni on vllm-omni. Hears you, sees one frame a second, answers out loud, and reports what the gate says happened.", on: [[2, 3.2], [5.8, 7]] },
          { id: "plan", tone: "model", k: "Planner", title: "Asked for hard tasks", text: "A large model, called rarely.", on: [] }
        ],
        [
          { id: "gate", tone: "code", k: "One gate", title: "Arbiter and authorizer", text: "Every action passes here. It stops the hands when you speak and asks before risky steps.", on: [[0.9, 1], [2.3, 5.05], [6.1, 10]] },
          { id: "driver", tone: "code", k: "openJiuwen driver", title: "Clicks and types", text: "macOS, Windows and Linux.", on: [[0.93, 1.1], [2.33, 4.95], [6.13, 10]] }
        ]
      ],
      links: ["words as they arrive", "steps"],
      captions: [
        [0, "You say “Open Mail, archive the newsletters”. Ears on your machine turn the audio into words as they arrive."],
        [0.6, "“Mail” decides the first step. The small model picks it from the words so far."],
        [0.93, "Mail opens 0.33 s after the word, while you are still speaking. Opening an app can be undone, so it may run early."],
        [2, "“newsletters” decides the archive step. The fast layer found the targets while you talked."],
        [2.33, "Archiving starts 0.33 s after you stop, then about 300 clicks a minute."],
        [2.6, "The live model says what is happening. The clicks never wait for it."],
        [5, "You speak again. Ears tell the gate directly, and the hands stop within 0.1 s."],
        [5.8, "“one” completes the correction. The small model re-decides from the new words."],
        [6.13, "The hands resume 0.33 s later, and the live model answers out loud."]
      ]
    }
  };

  function waveBars(x0, x1, cy) {
    let o = "";
    let i = 0;
    for (let x = x0 + 2; x < x1 - 1; x += 5, i++) {
      const h = 4 + 13 * Math.abs(Math.sin(i * 1.7) + Math.sin(i * 0.6 + 1)) / 2;
      o += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${(cy - h).toFixed(1)}" y2="${(cy + h).toFixed(1)}"/>`;
    }
    return o;
  }

  function laneMarks(lane, sx, cy, wide) {
    let o = "";
    switch (lane.type) {
      case "band":
        lane.spans.forEach(([a, b]) => { o += `<rect class="sd-l-band" x="${sx(a)}" y="${cy - 5}" width="${sx(b) - sx(a)}" height="10" rx="3"/>`; });
        break;
      case "ticks":
        lane.times.forEach((t) => { o += `<line class="sd-l-tick" x1="${sx(t)}" x2="${sx(t)}" y1="${cy - 9}" y2="${cy + 9}"/>`; });
        break;
      case "wave":
        lane.spans.forEach(([a, b, words]) => {
          o += `<g class="sd-l-wave">${waveBars(sx(a), sx(b), cy)}</g>`;
          if (wide && words) o += `<text class="sd-l-words" x="${sx(b) + 8}" y="${cy + 4}">${esc(words)}</text>`;
        });
        break;
      case "blocks":
        lane.spans.forEach(([a, b, words]) => {
          o += `<rect class="sd-l-block" x="${sx(a) + 1}" y="${cy - 11}" width="${sx(b) - sx(a) - 2}" height="22" rx="4"/><text class="sd-l-blockt" x="${(sx(a) + sx(b)) / 2}" y="${cy + 4}" text-anchor="middle">${esc(words)}</text>`;
        });
        break;
      case "dots":
        lane.times.forEach((t) => { o += `<circle class="${lane.hollow ? "sd-l-hollow" : "sd-l-dot"}" cx="${sx(t)}" cy="${cy}" r="${lane.hollow ? 3.4 : 4.2}"/>`; });
        (lane.late || []).forEach((t) => {
          o += `<circle class="sd-l-late" cx="${sx(t)}" cy="${cy}" r="5"/><line class="sd-l-late" x1="${sx(t) - 3}" y1="${cy - 3}" x2="${sx(t) + 3}" y2="${cy + 3}"/><line class="sd-l-late" x1="${sx(t) - 3}" y1="${cy + 3}" x2="${sx(t) + 3}" y2="${cy - 3}"/>`;
        });
        break;
      default:
        throw new Error(`Unknown lane type: ${lane.type}`);
    }
    return o;
  }

  function lanesSvg(width, spec) {
    const wide = width >= 560;
    const labelW = wide ? 168 : 0;
    const x0 = labelW + 6;
    const x1 = width - 10;
    const sx = (t) => +(x0 + ((x1 - x0) * t) / spec.dur).toFixed(1);
    const top = 24;
    const laneH = wide ? 46 : 58;
    const height = top + spec.lanes.length * laneH + 6;
    let o = "";
    let labels = "";
    for (let s = 0; s <= spec.dur; s += 2) {
      o += `<line class="sd-axis" x1="${sx(s)}" x2="${sx(s)}" y1="${top}" y2="${height - 6}"/><text class="sd-sec" x="${sx(s)}" y="14" text-anchor="middle">${s} s</text>`;
    }
    spec.lanes.forEach((lane, i) => {
      const y = top + i * laneH;
      const cy = y + (wide ? laneH / 2 : laneH / 2 + 9);
      o += `<g class="sd-lane sd-tone-${lane.tone}">`;
      o += `<line class="sd-rule" x1="0" x2="${width}" y1="${y}" y2="${y}"/>`;
      if (wide) {
        labels += `<text class="sd-name" x="4" y="${cy - 2}">${esc(lane.label)}</text><text class="sd-note" x="4" y="${cy + 14}">${esc(lane.sub)}</text>`;
      } else {
        labels += `<text class="sd-name" x="${x0}" y="${y + 16}">${esc(lane.label)}</text><text class="sd-note" x="${x1}" y="${y + 16}" text-anchor="end">${esc(lane.sub)}</text>`;
      }
      o += `<line class="sd-l-base" x1="${x0}" x2="${x1}" y1="${cy}" y2="${cy}"/>`;
      o += laneMarks(lane, sx, cy, wide);
      o += "</g>";
    });
    o += `<rect class="sd-curtain" x="${x0}" y="${top + 1}" width="${x1 - x0}" height="${height - top - 7}"/>`;
    o += labels;
    o += `<line class="sd-playhead" x1="${x0}" x2="${x0}" y1="${top - 4}" y2="${height - 6}"/>`;
    return { html: `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Ten seconds of one spoken request, lane by lane.">${o}</svg>`, x0, x1 };
  }

  function flowHtml(spec) {
    const box = (b) =>
      `<div class="sd-box sd-box-${b.tone}" data-id="${b.id}"><div class="sd-box-k">${esc(b.k)}</div><div class="sd-box-t">${esc(b.title)}</div><div class="sd-box-x">${esc(b.text)}</div></div>`;
    return spec.cols
      .map((col, i) => `<div class="sd-col">${col.map(box).join("")}</div>${i < spec.links.length ? `<div class="sd-link"><span>${esc(spec.links[i])}</span></div>` : ""}`)
      .join("");
  }

  const HOLD_SECONDS = 1.4;

  function player(root) {
    const spec = PLAYERS[root.dataset.sdPlayer];
    if (!spec) throw new Error(`Unknown player: ${root.dataset.sdPlayer}`);
    root.innerHTML =
      `<div class="sd-lanes"></div><p class="sd-now"></p><div class="sd-flow">${flowHtml(spec)}</div>` +
      `<div class="sd-ctl"><button type="button" class="sd-btn"></button><span>Plays in real time. Click the timeline to jump.</span></div>`;
    const lanes = root.querySelector(".sd-lanes");
    const now = root.querySelector(".sd-now");
    const button = root.querySelector(".sd-btn");
    const boxes = spec.cols.flat().map((b) => ({ spans: b.on, el: root.querySelector(`.sd-box[data-id="${b.id}"]`) }));
    let geo = null;
    let t = stillMotion.matches ? spec.dur : 0;
    let playing = !stillMotion.matches;
    let visible = false;
    let last = 0;
    let frame = 0;

    const paint = () => {
      const shown = Math.min(t, spec.dur);
      const x = geo.x0 + ((geo.x1 - geo.x0) * shown) / spec.dur;
      const head = lanes.querySelector(".sd-playhead");
      const curtain = lanes.querySelector(".sd-curtain");
      head.setAttribute("x1", x);
      head.setAttribute("x2", x);
      curtain.setAttribute("x", x);
      curtain.setAttribute("width", Math.max(0, geo.x1 - x));
      boxes.forEach((b) => b.el.classList.toggle("on", b.spans.some(([a, z]) => shown >= a && shown <= z)));
      let line = spec.captions[0][1];
      spec.captions.forEach(([at, words]) => { if (shown >= at) line = words; });
      if (now.textContent !== line) now.textContent = line;
      button.textContent = playing ? "Pause" : "Play";
    };

    const draw = () => {
      geo = lanesSvg(lanes.clientWidth, spec);
      lanes.innerHTML = geo.html;
      paint();
    };

    const tick = (stamp) => {
      frame = 0;
      if (!playing || !visible) return;
      t += Math.min(0.1, (stamp - last) / 1000);
      last = stamp;
      if (t > spec.dur + HOLD_SECONDS) t = 0;
      paint();
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      if (frame || !playing || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    button.addEventListener("click", () => {
      playing = !playing;
      if (playing && t >= spec.dur) t = 0;
      paint();
      run();
    });
    lanes.addEventListener("pointerdown", (event) => {
      const x = event.clientX - lanes.getBoundingClientRect().left;
      t = Math.max(0, Math.min(spec.dur, ((x - geo.x0) / (geo.x1 - geo.x0)) * spec.dur));
      playing = false;
      paint();
    });
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      run();
    }, { threshold: 0.35 }).observe(root);
    new ResizeObserver(draw).observe(lanes);
    draw();
  }

  /* ---------- Result cells ---------- */

  function fillResults() {
    document.querySelectorAll("[data-sd-result]").forEach((cell) => {
      const key = cell.dataset.sdResult;
      if (!(key in RESULTS)) throw new Error(`Unknown result: ${key}`);
      if (RESULTS[key] === null) return;
      cell.textContent = `${RESULTS[key]}${UNITS[key] || ""}`;
      cell.classList.add("sd-filled");
      if (INDICATIVE) cell.classList.add("sd-todo");
    });
  }

  document.querySelectorAll("[data-sd-scrolly]").forEach(scrollClock);
  document.querySelectorAll("[data-sd-clock]").forEach(staticClock);
  document.querySelectorAll("[data-sd-player]").forEach(player);
  fillResults();
})();
