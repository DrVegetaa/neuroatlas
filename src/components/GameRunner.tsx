
import { useEffect, useRef, useState } from "react";
import { cognitiveGameMap, compareToNorm } from "../data/cognitiveGames";
import { useAssessmentStore, GameResult } from "../store/useAssessmentStore";
import { useBrainStore } from "../store/useBrainStore";
import { COLORS, UI } from "../theme";

// Shared style tokens (keep colours consistent across every game)
const C = {
  amber: UI.amber,        // Start button + score highlight (matches brain selection)
  accent: UI.accent,      // sky-blue UI accent (rings, headers, active labels)
  primary: UI.text,       // primary text
  secondary: UI.textSub,  // secondary / grey text
  tileIdle: UI.tileIdle,
  tileBorder: UI.tileBorder,
  good: UI.good,          // teal — correct feedback
  bad: UI.bad,            // coral — wrong feedback
};

const instructionLine: React.CSSProperties = {
  fontSize: 12, lineHeight: 1.5, color: C.secondary, margin: "0 0 12px",
};

// A reusable "score / round" status row shown below every game's play area.
function StatusRow({ left, right }: { left: string; right: string }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      fontSize: 11, letterSpacing: "0.04em", color: C.secondary, marginTop: 12,
    }}>
      <span>{left}</span>
      <span style={{ color: C.amber, fontWeight: 700 }}>{right}</span>
    </div>
  );
}

// A full-width amber primary button (Start / Play again etc.).
function PrimaryButton({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: "100%", padding: "9px 0", marginTop: 12, background: C.amber,
        border: "none", borderRadius: 6, color: "#1a0e06", fontWeight: 700,
        fontSize: 12, cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.5 : 1, transition: "opacity 0.15s, filter 0.15s",
      }}
    >
      {children}
    </button>
  );
}

function RightPanel({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div style={{
      position: "absolute", top: 24, right: 24, width: 300,
      maxHeight: "calc(100vh - 48px)", overflowY: "auto",
      background: UI.panelBg, backdropFilter: "blur(14px)",
      borderRight: `3px solid ${UI.panelBorder}`,
      color: UI.text, borderRadius: "8px 0 0 8px",
      padding: "16px 18px 20px", fontFamily: "system-ui, sans-serif",
      boxShadow: "0 4px 28px rgba(0,0,0,0.65)", scrollbarWidth: "none",
    }}>
      <button
        onClick={onClose}
        aria-label="Close"
        style={{ position: "absolute", top: 8, right: 10, background: "none", border: "none", color: UI.textSub, fontSize: 16, lineHeight: 1, cursor: "pointer", padding: "2px 4px" }}
      >×</button>
      {children}
    </div>
  );
}

// Tiny inline progress line (most-recent runs, left → right)
function ProgressLine({ results, higherIsBetter }: { results: GameResult[]; higherIsBetter: boolean }) {
  if (results.length < 2) return null;
  const recent = results.slice(-8);
  const scores = recent.map((r) => r.score);
  const min = Math.min(...scores);
  const max = Math.max(...scores);
  const range = max - min || 1;
  const w = 240, h = 40;
  const pts = recent.map((r, i) => {
    const x = (i / (recent.length - 1)) * w;
    // Normalise so "better" is always toward the TOP of the chart.
    let frac = (r.score - min) / range;
    if (!higherIsBetter) frac = 1 - frac;
    const y = h - frac * h;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: C.secondary, marginBottom: 6 }}>
        Your progress ({recent.length} runs)
      </div>
      <svg width={w} height={h} style={{ display: "block" }}>
        <polyline points={pts.join(" ")} fill="none" stroke={COLORS.highlight} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map((p, i) => {
          const [x, y] = p.split(",");
          return <circle key={`pt${i}-${recent[i].takenAt}`} cx={x} cy={y} r="2.5" fill={COLORS.highlight} />;
        })}
      </svg>
    </div>
  );
}

// GAME 1 — Memory span (tile sequence)
const MS_GRID = 9; // 3×3
const FLASH_ON = 600;  // ms a tile stays lit
const FLASH_GAP = 200; // ms gap between flashes

function MemorySpanGame({ onFinish }: { onFinish: (score: number) => void }) {
  const [sequence, setSequence] = useState<number[]>([]);
  const [flashing, setFlashing] = useState<number | null>(null);
  const [phase, setPhase] = useState<"idle" | "showing" | "input">("idle");
  const [inputIdx, setInputIdx] = useState(0);
  // Per-tile transient feedback: "correct" (amber pop) or "wrong" (red shake).
  const [feedback, setFeedback] = useState<{ tile: number; kind: "correct" | "wrong" } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const startRound = (seq: number[]) => {
    setPhase("showing");
    setInputIdx(0);
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const step = FLASH_ON + FLASH_GAP;
    seq.forEach((tile, i) => {
      timers.current.push(setTimeout(() => setFlashing(tile), i * step + 300));
      timers.current.push(setTimeout(() => setFlashing(null), i * step + 300 + FLASH_ON));
    });
    timers.current.push(setTimeout(() => setPhase("input"), seq.length * step + 400));
  };

  const begin = () => {
    // Start at span 2 per the spec.
    const first = [rand(MS_GRID), rand(MS_GRID)];
    setSequence(first);
    startRound(first);
  };

  const tapTile = (tile: number) => {
    if (phase !== "input") return;
    if (tile === sequence[inputIdx]) {
      setFeedback({ tile, kind: "correct" });
      setTimeout(() => setFeedback(null), 240);
      if (inputIdx === sequence.length - 1) {
        const next = [...sequence, rand(MS_GRID)];
        setTimeout(() => { setSequence(next); startRound(next); }, 260);
      } else {
        setInputIdx(inputIdx + 1);
      }
    } else {
      setFeedback({ tile, kind: "wrong" });
      // Score = last fully-completed span (sequence length − 1, min 0).
      setTimeout(() => onFinish(Math.max(0, sequence.length - 1)), 420);
      setPhase("idle");
    }
  };

  const span = sequence.length; // current sequence length being attempted

  return (
    <div>
      <p style={instructionLine}>
        {phase === "idle" && "Watch the tiles light up, then tap them back in order. Each round adds one tile."}
        {phase === "showing" && "Watch carefully…"}
        {phase === "input" && "Now repeat the sequence."}
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
        {Array.from({ length: MS_GRID }).map((_, i) => {
          const lit = flashing === i;
          const fb = feedback?.tile === i ? feedback.kind : null;
          return (
            <button
              key={i}
              onClick={() => tapTile(i)}
              disabled={phase !== "input"}
              style={{
                aspectRatio: "1", borderRadius: 8,
                border: `1px solid ${fb === "wrong" ? C.bad : C.tileBorder}`,
                background: lit || fb === "correct" ? C.amber : fb === "wrong" ? "rgba(192,73,46,0.3)" : C.tileIdle,
                cursor: phase === "input" ? "pointer" : "default",
                transition: "background 0.12s, border-color 0.12s",
                animation: lit ? "tileGlow 0.6s ease-in-out" :
                           fb === "correct" ? "tilePulse 0.24s ease" :
                           fb === "wrong" ? "shake 0.4s ease" : "none",
              }}
            />
          );
        })}
      </div>
      {phase === "idle" && sequence.length === 0 && <PrimaryButton onClick={begin}>Start</PrimaryButton>}
      <StatusRow
        left={phase === "input" ? `Tile ${inputIdx + 1} of ${span}` : "Tap a tile sequence back"}
        right={`Span ${span}`}
      />
    </div>
  );
}

// GAME 2 — Reaction time (single circle)
const RT_ROUNDS = 5;

function ReactionTimeGame({ onFinish }: { onFinish: (score: number) => void }) {
  const [state, setState] = useState<"idle" | "waiting" | "go" | "tooSoon" | "result">("idle");
  const [times, setTimes] = useState<number[]>([]);
  const [lastRt, setLastRt] = useState<number | null>(null);
  const goAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const nextRound = () => {
    setState("waiting");
    setLastRt(null);
    const delay = 1500 + Math.random() * 2000; // 1.5–3.5s
    timer.current = setTimeout(() => {
      goAt.current = performance.now();
      setState("go");
    }, delay);
  };

  const recordHit = (rt: number) => {
    const newTimes = [...times, rt];
    setTimes(newTimes);
    setLastRt(rt);
    if (newTimes.length >= RT_ROUNDS) {
      const avg = Math.round(newTimes.reduce((a, b) => a + b, 0) / newTimes.length);
      setTimeout(() => onFinish(avg), 700);
      setState("result");
    } else {
      setState("result");
    }
  };

  const handleClick = () => {
    if (state === "idle") return nextRound();
    if (state === "tooSoon") return nextRound();
    if (state === "result" && times.length < RT_ROUNDS) return nextRound();
    if (state === "waiting") {
      // Tapped too early — penalise with +200ms and treat as this round's score.
      clearTimeout(timer.current);
      setState("tooSoon");
      return;
    }
    if (state === "go") {
      const rt = Math.round(performance.now() - goAt.current);
      recordHit(rt);
    }
  };

  const round = times.length;
  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;

  const circleBg =
    state === "go" ? C.amber :
    state === "waiting" ? "rgba(255,255,255,0.07)" :
    state === "tooSoon" ? "rgba(192,73,46,0.25)" :
    "rgba(255,255,255,0.05)";

  const label =
    state === "idle" ? "Start" :
    state === "waiting" ? "Wait…" :
    state === "go" ? "NOW!" :
    state === "tooSoon" ? "Too early!" :
    lastRt !== null ? `${lastRt} ms` : "Tap to continue";

  const sub =
    state === "tooSoon" ? "Wait for amber. Tap to retry." :
    state === "result" && times.length < RT_ROUNDS ? "Tap to continue" :
    "";

  return (
    <div>
      <p style={instructionLine}>
        Wait for the circle to turn amber, then tap as fast as you can.
      </p>
      <div style={{ display: "flex", justifyContent: "center", padding: "8px 0 4px" }}>
        <button
          onClick={handleClick}
          style={{
            width: 150, height: 150, borderRadius: "50%", border: "none",
            background: circleBg, color: state === "go" ? "#1a0e06" : C.primary,
            fontSize: 20, fontWeight: 800, cursor: "pointer",
            transition: "background 0.12s",
            animation: state === "waiting" ? "softPulse 1.4s ease-in-out infinite" :
                       state === "go" ? "tileGlow 0.6s ease-in-out infinite" : "none",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4,
          }}
        >
          <span>{label}</span>
          {sub && <span style={{ fontSize: 10, fontWeight: 500, opacity: 0.8 }}>{sub}</span>}
        </button>
      </div>
      <StatusRow left={`Round ${Math.min(round + 1, RT_ROUNDS)} of ${RT_ROUNDS}`} right={avg ? `Avg ${avg} ms` : "—"} />
      {/* Per-round log */}
      {times.length > 0 && (
        <div style={{ marginTop: 10, fontSize: 11, color: C.secondary, lineHeight: 1.7 }}>
          {times.map((t, i) => (
            <div key={`r${i}-${t}`}>Round {i + 1}: {t} ms — {t < 300 ? "✓ good" : t < 450 ? "ok" : "slow"}</div>
          ))}
        </div>
      )}
    </div>
  );
}

// GAME 3 — Visual memory grid (kind: "visual-memory-grid")
const VM_GRID = 16; // 4×4
const VM_ROUNDS = 3;

function VisualMemoryGame({ onFinish }: { onFinish: (score: number) => void }) {
  const [phase, setPhase] = useState<"idle" | "show" | "input" | "between">("idle");
  const [target, setTarget] = useState<Set<number>>(new Set());
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [wrongFlash, setWrongFlash] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const startRound = () => {
    // Random subset of 4–6 cells.
    const count = 4 + Math.floor(Math.random() * 3);
    const set = new Set<number>();
    while (set.size < count) set.add(rand(VM_GRID));
    setTarget(set);
    setPicked(new Set());
    setPhase("show");
    timer.current = setTimeout(() => setPhase("input"), 2000); // lit for 2s
  };

  const begin = () => { setRound(0); setScore(0); startRound(); };

  const tap = (i: number) => {
    if (phase !== "input" || picked.has(i)) return;
    if (target.has(i)) {
      const next = new Set(picked).add(i);
      setPicked(next);
      // Round ends when all target cells found.
      if (next.size === target.size) {
        const newScore = score + target.size;
        setScore(newScore);
        setPhase("between");
        timer.current = setTimeout(() => {
          if (round + 1 >= VM_ROUNDS) onFinish(newScore);
          else { setRound(round + 1); startRound(); }
        }, 800);
      }
    } else {
      setWrongFlash(i);
      setTimeout(() => setWrongFlash(null), 350);
    }
  };

  return (
    <div>
      <p style={instructionLine}>
        {phase === "idle" && "Some squares will flash amber. Remember them, then tap them back."}
        {phase === "show" && "Memorise the lit squares…"}
        {phase === "input" && "Tap the squares that were lit."}
        {phase === "between" && "Nice — next round…"}
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
        {Array.from({ length: VM_GRID }).map((_, i) => {
          const showLit = phase === "show" && target.has(i);
          const found = picked.has(i);
          const wrong = wrongFlash === i;
          return (
            <button
              key={i}
              onClick={() => tap(i)}
              disabled={phase !== "input"}
              style={{
                aspectRatio: "1", borderRadius: 6,
                border: `2px solid ${found ? C.amber : wrong ? C.bad : C.tileBorder}`,
                background: showLit ? C.amber : found ? "rgba(206,154,63,0.25)" : wrong ? "rgba(192,73,46,0.3)" : C.tileIdle,
                cursor: phase === "input" ? "pointer" : "default",
                transition: "background 0.15s, border-color 0.15s",
                animation: showLit ? "tileGlow 1s ease-in-out infinite" :
                           found ? "tilePulse 0.24s ease" :
                           wrong ? "shake 0.35s ease" : "none",
              }}
            />
          );
        })}
      </div>
      {phase === "idle" && <PrimaryButton onClick={begin}>Start</PrimaryButton>}
      <StatusRow left={`Round ${Math.min(round + 1, VM_ROUNDS)} of ${VM_ROUNDS}`} right={`Score ${score}`} />
    </div>
  );
}

// GAME 4 — Sustained attention / "Spot the X" (kind: "sustained-attention")
const SA_TOTAL = 30;   // letters in the stream
const SA_INTERVAL = 600; // ms per letter
const SA_LETTERS = "ABCDEFGHJKLMNPRSTUVWZ"; // distractors (no X)

function SustainedAttentionGame({ onFinish }: { onFinish: (score: number) => void }) {
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");
  const [current, setCurrent] = useState<string>("");
  const [shownCount, setShownCount] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [falseAlarms, setFalseAlarms] = useState(0);
  const [flash, setFlash] = useState<"hit" | "false" | null>(null);
  const isX = useRef(false);
  const responded = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  // Keyboard support (spacebar) while running.
  useEffect(() => {
    if (phase !== "run") return;
    const onKey = (e: KeyboardEvent) => { if (e.code === "Space") { e.preventDefault(); respond(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const showNext = (count: number) => {
    if (count >= SA_TOTAL) {
      setPhase("done");
      // Final score = hits − false alarms (floored at 0).
      const finalHits = hitsRef.current;
      const finalFalse = falseRef.current;
      onFinish(Math.max(0, finalHits - finalFalse));
      return;
    }
    const makeX = Math.random() < 0.25;
    isX.current = makeX;
    responded.current = false;
    setCurrent(makeX ? "X" : SA_LETTERS[rand(SA_LETTERS.length)]);
    setShownCount(count + 1);
    timer.current = setTimeout(() => {
      // If it was an X and the player never responded, that's a miss.
      if (isX.current && !responded.current) setMisses((m) => m + 1);
      showNext(count + 1);
    }, SA_INTERVAL);
  };

  // Refs to read latest hit/false counts inside the timeout closure.
  const hitsRef = useRef(0);
  const falseRef = useRef(0);
  useEffect(() => { hitsRef.current = hits; }, [hits]);
  useEffect(() => { falseRef.current = falseAlarms; }, [falseAlarms]);

  const respond = () => {
    if (phase !== "run" || responded.current) return;
    responded.current = true;
    if (isX.current) { setHits((h) => h + 1); setFlash("hit"); }
    else { setFalseAlarms((f) => f + 1); setFlash("false"); }
    setTimeout(() => setFlash(null), 200);
  };

  const begin = () => {
    setHits(0); setMisses(0); setFalseAlarms(0); setShownCount(0);
    hitsRef.current = 0; falseRef.current = 0;
    setPhase("run");
    showNext(0);
  };

  return (
    <div>
      <p style={instructionLine}>
        Letters appear one at a time. Tap (or press space) only when you see an <strong>X</strong>.
      </p>
      <button
        onClick={respond}
        disabled={phase !== "run"}
        style={{
          width: "100%", height: 130, borderRadius: 10, border: "none",
          background: flash === "hit" ? C.amber : flash === "false" ? "rgba(192,73,46,0.4)" : "rgba(255,255,255,0.05)",
          color: flash === "hit" ? "#1a0e06" : C.primary,
          fontSize: 52, fontWeight: 800, cursor: phase === "run" ? "pointer" : "default",
          transition: "background 0.12s",
          animation: flash === "hit" ? "tilePulse 0.2s ease" : flash === "false" ? "shake 0.3s ease" : "none",
        }}
      >
        {phase === "idle" ? "Ready?" : phase === "done" ? "Done" : current}
      </button>
      <StatusRow
        left={`Letter ${shownCount} of ${SA_TOTAL}`}
        right={`Hits ${hits} · Miss ${misses} · FA ${falseAlarms}`}
      />
      {phase === "idle" && <PrimaryButton onClick={begin}>Start</PrimaryButton>}
    </div>
  );
}

// GAME 5 — Verbal fluency / "Name That Many" (kind: "verbal-fluency")
const VF_SECONDS = 60;
const VF_CATEGORIES = ["Animals", "Things in a kitchen", "Fruits & vegetables", "Sports"];

function VerbalFluencyGame({ onFinish }: { onFinish: (score: number) => void }) {
  const [phase, setPhase] = useState<"idle" | "run">("idle");
  const [category] = useState(() => VF_CATEGORIES[rand(VF_CATEGORIES.length)]);
  const [words, setWords] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [remaining, setRemaining] = useState(VF_SECONDS);
  const timer = useRef<ReturnType<typeof setInterval>>();
  const wordsRef = useRef<string[]>([]);

  useEffect(() => () => clearInterval(timer.current), []);
  useEffect(() => { wordsRef.current = words; }, [words]);

  const begin = () => {
    setPhase("run");
    setRemaining(VF_SECONDS);
    timer.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(timer.current);
          onFinish(wordsRef.current.length);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
  };

  const commit = (raw: string) => {
    const word = raw.trim().toLowerCase();
    if (word && !words.includes(word)) setWords([...words, word]);
    setInput("");
  };

  // Animated countdown ring. The circle's stroke-dashoffset shrinks as time runs
  // out — a common SVG trick: a full-circumference dash that we "uncover".
  const R = 26, CIRC = 2 * Math.PI * R;
  const frac = remaining / VF_SECONDS;

  return (
    <div>
      <p style={instructionLine}>Name as many as you can. Press Enter or comma after each.</p>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
        <svg width={64} height={64}>
          <circle cx={32} cy={32} r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={5} />
          <circle
            cx={32} cy={32} r={R} fill="none" stroke={C.amber} strokeWidth={5} strokeLinecap="round"
            strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - frac)}
            transform="rotate(-90 32 32)" style={{ transition: "stroke-dashoffset 1s linear" }}
          />
          <text x={32} y={37} textAnchor="middle" fontSize={16} fontWeight={700} fill={C.primary}>{remaining}</text>
        </svg>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: C.secondary }}>Category</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: C.amber }}>{category}</div>
        </div>
      </div>

      {phase === "idle" ? (
        <PrimaryButton onClick={begin}>Start</PrimaryButton>
      ) : (
        <input
          autoFocus
          value={input}
          onChange={(e) => {
            const v = e.target.value;
            if (v.endsWith(",")) commit(v.slice(0, -1));
            else setInput(v);
          }}
          onKeyDown={(e) => { if (e.key === "Enter") commit(input); }}
          placeholder="Type a word, then Enter"
          style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px", borderRadius: 6, border: `1px solid ${C.tileBorder}`, background: "rgba(255,255,255,0.05)", color: C.primary, fontSize: 13 }}
        />
      )}

      {/* Word chips */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
        {words.map((w) => (
          <span key={w} style={{
            fontSize: 11, padding: "3px 8px", borderRadius: 12,
            background: "rgba(206,154,63,0.18)", border: `1px solid ${C.amber}44`,
            color: C.primary, animation: "tilePulse 0.24s ease",
          }}>{w}</span>
        ))}
      </div>
      <StatusRow left="Words named" right={`${words.length}`} />
    </div>
  );
}

// GAME 6 — Emotional face / "Read the Room" (kind: "emotion-match")
const EMOTIONS = ["Happy", "Sad", "Angry", "Fearful", "Surprised", "Disgusted"];
const EF_ROUNDS = 10;

// Text descriptions of expressions + the correct emotion. No images needed.
const FACE_PROMPTS: { desc: string; answer: string }[] = [
  { desc: "Eyes wide, mouth slightly open, eyebrows raised high.", answer: "Surprised" },
  { desc: "Corners of the mouth pulled up, cheeks raised, crow's-feet at the eyes.", answer: "Happy" },
  { desc: "Eyebrows drawn together and down, lips pressed tight, jaw set.", answer: "Angry" },
  { desc: "Inner eyebrows raised, lip corners pulled down, gaze lowered.", answer: "Sad" },
  { desc: "Eyebrows raised and pulled together, eyes wide, lips stretched back.", answer: "Fearful" },
  { desc: "Nose wrinkled, upper lip raised, eyes slightly narrowed.", answer: "Disgusted" },
  { desc: "Broad open smile, eyes crinkled, relaxed brow.", answer: "Happy" },
  { desc: "Mouth turned down, trembling lower lip, slumped gaze.", answer: "Sad" },
  { desc: "Jaw dropped, eyebrows shot up, frozen stare.", answer: "Surprised" },
  { desc: "Tense stare, flared nostrils, clenched jaw.", answer: "Angry" },
  { desc: "Raised tense brows, shoulders drawn up, wide alert eyes.", answer: "Fearful" },
  { desc: "Upper lip curled, head pulled back, squinting.", answer: "Disgusted" },
];

function buildOptions(answer: string): string[] {
  // Correct answer + 3 random distractors, shuffled.
  const distractors = EMOTIONS.filter((e) => e !== answer);
  shuffle(distractors);
  const opts = [answer, ...distractors.slice(0, 3)];
  shuffle(opts);
  return opts;
}

function EmotionMatchGame({ onFinish }: { onFinish: (score: number) => void }) {
  const [phase, setPhase] = useState<"idle" | "play">("idle");
  const [deck] = useState(() => { const d = [...FACE_PROMPTS]; shuffle(d); return d.slice(0, EF_ROUNDS); });
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [options, setOptions] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ picked: string; correct: string } | null>(null);

  const prompt = deck[round];

  const begin = () => { setRound(0); setScore(0); setOptions(buildOptions(deck[0].answer)); setPhase("play"); };

  const pick = (choice: string) => {
    if (feedback) return;
    const correct = prompt.answer;
    const right = choice === correct;
    setFeedback({ picked: choice, correct });
    const newScore = right ? score + 1 : score;
    setScore(newScore);
    setTimeout(() => {
      if (round + 1 >= EF_ROUNDS) { onFinish(newScore); return; }
      const nextRound = round + 1;
      setRound(nextRound);
      setOptions(buildOptions(deck[nextRound].answer));
      setFeedback(null);
    }, 1100);
  };

  if (phase === "idle") {
    return (
      <div>
        <p style={instructionLine}>
          Read each description of a facial expression and pick the emotion it shows. {EF_ROUNDS} rounds.
        </p>
        <PrimaryButton onClick={begin}>Start</PrimaryButton>
      </div>
    );
  }

  return (
    <div>
      <p style={instructionLine}>Which emotion is this?</p>
      <div style={{
        background: "rgba(255,255,255,0.05)", border: `1px solid ${C.tileBorder}`,
        borderRadius: 8, padding: "14px 14px", marginBottom: 12, fontSize: 13.5,
        lineHeight: 1.5, color: C.primary, fontStyle: "italic", minHeight: 56,
      }}>
        “{prompt.desc}”
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {options.map((opt) => {
          const isPicked = feedback?.picked === opt;
          const isCorrect = feedback?.correct === opt;
          const bg = feedback
            ? isCorrect ? C.amber : isPicked ? "rgba(192,73,46,0.4)" : C.tileIdle
            : C.tileIdle;
          return (
            <button
              key={opt}
              onClick={() => pick(opt)}
              disabled={!!feedback}
              style={{
                padding: "11px 0", borderRadius: 6, border: `1px solid ${C.tileBorder}`,
                background: bg, color: feedback && isCorrect ? "#1a0e06" : C.primary,
                fontSize: 12.5, fontWeight: 600, cursor: feedback ? "default" : "pointer",
                transition: "background 0.15s",
                animation: feedback && isCorrect ? "tilePulse 0.24s ease" :
                           feedback && isPicked && !isCorrect ? "shake 0.35s ease" : "none",
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
      <StatusRow left={`Round ${round + 1} of ${EF_ROUNDS}`} right={`Score ${score}`} />
    </div>
  );
}

// GAME 7 — Word association / "Quick Categories" (kind: "word-association")
const WA_SECONDS = 60;
const WA_CATEGORIES = ["Animal", "Food", "Tool", "Vehicle"] as const;
type WACategory = (typeof WA_CATEGORIES)[number];

// Each word maps to exactly one of the 4 fixed categories.
const WA_WORDS: { word: string; cat: WACategory }[] = [
  // Animals
  ...["Eagle", "Salmon", "Dolphin", "Wasp", "Panther", "Gecko", "Flamingo", "Cobra", "Walrus", "Bison"]
    .map((word) => ({ word, cat: "Animal" as WACategory })),
  // Food
  ...["Broccoli", "Mango", "Croissant", "Lentil", "Anchovy", "Papaya", "Artichoke", "Quinoa", "Brie", "Tapioca"]
    .map((word) => ({ word, cat: "Food" as WACategory })),
  // Tools
  ...["Wrench", "Chisel", "Pliers", "Drill", "Trowel", "Clamp", "Mallet", "Caliper", "Lathe", "Awl"]
    .map((word) => ({ word, cat: "Tool" as WACategory })),
  // Vehicles
  ...["Tram", "Canoe", "Helicopter", "Submarine", "Gondola", "Rickshaw", "Zeppelin", "Catamaran", "Monorail", "Segway"]
    .map((word) => ({ word, cat: "Vehicle" as WACategory })),
];

// A reusable sky-blue countdown ring (mirrors the VerbalFluency ring, but in the
// UI accent colour per the new theme). Shows the seconds remaining in the centre.
function CountdownRing({ remaining, total }: { remaining: number; total: number }) {
  const R = 26, CIRC = 2 * Math.PI * R;
  const frac = remaining / total;
  return (
    <svg width={64} height={64}>
      <circle cx={32} cy={32} r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={5} />
      <circle
        cx={32} cy={32} r={R} fill="none" stroke={C.accent} strokeWidth={5} strokeLinecap="round"
        strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - frac)}
        transform="rotate(-90 32 32)" style={{ transition: "stroke-dashoffset 1s linear" }}
      />
      <text x={32} y={37} textAnchor="middle" fontSize={16} fontWeight={700} fill={C.primary}>{remaining}</text>
    </svg>
  );
}

function WordAssociationGame({ onFinish }: { onFinish: (score: number) => void }) {
  const [phase, setPhase] = useState<"idle" | "run">("idle");
  const [remaining, setRemaining] = useState(WA_SECONDS);
  const [score, setScore] = useState(0);
  const [seen, setSeen] = useState(0);
  // Shuffled deck + position; reshuffles and continues when it runs out.
  const deck = useRef<{ word: string; cat: WACategory }[]>([]);
  const pos = useRef(0);
  const [current, setCurrent] = useState<{ word: string; cat: WACategory } | null>(null);
  // Transient per-button feedback so the chosen category flashes teal/coral.
  const [feedback, setFeedback] = useState<{ cat: WACategory; kind: "correct" | "wrong" } | null>(null);
  const timer = useRef<ReturnType<typeof setInterval>>();
  const fbTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => { clearInterval(timer.current); clearTimeout(fbTimer.current); }, []);

  const drawNext = () => {
    if (pos.current >= deck.current.length) {
      const fresh = [...WA_WORDS];
      shuffle(fresh);
      deck.current = fresh;
      pos.current = 0;
    }
    setCurrent(deck.current[pos.current]);
    pos.current += 1;
  };

  const begin = () => {
    const fresh = [...WA_WORDS];
    shuffle(fresh);
    deck.current = fresh;
    pos.current = 0;
    setScore(0);
    setSeen(0);
    setRemaining(WA_SECONDS);
    setPhase("run");
    drawNext();
    setSeen(1);
    timer.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(timer.current);
          setPhase("idle");
          // Read the freshest score via the functional update closure below.
          setScore((s) => { onFinish(s); return s; });
          return 0;
        }
        return r - 1;
      });
    }, 1000);
  };

  const choose = (cat: WACategory) => {
    if (phase !== "run" || !current || feedback) return;
    if (cat === current.cat) {
      setFeedback({ cat, kind: "correct" });
      setScore((s) => s + 1);
      fbTimer.current = setTimeout(() => {
        setFeedback(null);
        drawNext();
        setSeen((n) => n + 1);
      }, 220);
    } else {
      // Wrong → shake the chosen button; the word stays for another attempt.
      setFeedback({ cat, kind: "wrong" });
      fbTimer.current = setTimeout(() => setFeedback(null), 380);
    }
  };

  return (
    <div>
      <p style={instructionLine}>
        A word appears — tap the category it belongs to as fast as you can. 60 seconds.
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
        <CountdownRing remaining={remaining} total={WA_SECONDS} />
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: C.secondary }}>Sort the word</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.accent }}>Quick Categories</div>
        </div>
      </div>

      {phase === "idle" ? (
        <PrimaryButton onClick={begin}>Start</PrimaryButton>
      ) : (
        <>
          {/* Word display box — large, centred, prominent */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            height: 76, borderRadius: 10, marginBottom: 12,
            background: C.tileIdle, border: `1px solid ${C.tileBorder}`,
            fontSize: 26, fontWeight: 800, color: C.primary, letterSpacing: "0.01em",
          }}>
            {current?.word}
          </div>

          {/* 2×2 grid of the 4 fixed categories */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {WA_CATEGORIES.map((cat) => {
              const fb = feedback?.cat === cat ? feedback.kind : null;
              return (
                <button
                  key={cat}
                  onClick={() => choose(cat)}
                  disabled={!!feedback}
                  style={{
                    padding: "13px 0", borderRadius: 6,
                    border: `1px solid ${fb === "wrong" ? C.bad : fb === "correct" ? C.good : C.tileBorder}`,
                    background: fb === "correct" ? C.good : fb === "wrong" ? "rgba(194,80,72,0.3)" : C.tileIdle,
                    color: fb === "correct" ? "#0a0e14" : C.primary,
                    fontSize: 13, fontWeight: 600, cursor: feedback ? "default" : "pointer",
                    transition: "background 0.12s, border-color 0.12s",
                    animation: fb === "correct" ? "tilePulse 0.22s ease" : fb === "wrong" ? "shake 0.38s ease" : "none",
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </>
      )}
      <StatusRow left={`Word ${seen}`} right={`Score ${score}`} />
    </div>
  );
}

// GAME 8 — Spatial rotation / "Shape Spinner" (kind: "spatial-rotation")
const SR_SECONDS = 90;

// 5 asymmetric polygon shapes (60×60 viewBox). Asymmetry guarantees a mirror can
// never coincide with any pure rotation, so "Same" vs "Mirror" is always decidable.
const SR_SHAPES = [
  "0,0 40,0 40,30 60,30 60,60 0,60",            // L-step
  "0,30 20,30 20,0 60,0 60,60 0,60",            // Reverse-step
  "0,0 20,0 20,40 60,40 60,60 0,60",            // Hook
  "0,0 60,0 60,20 25,20 25,35 50,35 50,55 0,55", // F-cut
  "0,0 40,0 40,25 60,25 60,60 20,60 20,35 0,35", // Z-jog
];
const SR_ANGLES = [0, 90, 180, 270];

// Renders one shape: dark fill, sky-blue stroke, rotated (and optionally mirrored)
// purely via CSS transforms on the <svg> element.
function SRShape({ points, rotation, mirror }: { points: string; rotation: number; mirror: boolean }) {
  return (
    <svg
      width={100} height={100} viewBox="0 0 60 60"
      style={{
        transform: `${mirror ? "scaleX(-1) " : ""}rotate(${rotation}deg)`,
        transformOrigin: "center",
      }}
    >
      <polygon points={points} fill="rgba(95,168,211,0.12)" stroke={C.accent} strokeWidth={2.5} strokeLinejoin="round" />
    </svg>
  );
}

interface SRTrial { points: string; leftRot: number; rightRot: number; mirror: boolean; }

function makeSRTrial(): SRTrial {
  const points = SR_SHAPES[rand(SR_SHAPES.length)];
  const leftRot = SR_ANGLES[rand(SR_ANGLES.length)];
  const mirror = Math.random() < 0.5;
  // Give the right shape a DIFFERENT rotation so "Same" still requires mental
  // rotation rather than a trivial pixel match.
  let rightRot = SR_ANGLES[rand(SR_ANGLES.length)];
  if (!mirror && rightRot === leftRot) rightRot = (rightRot + 90) % 360;
  return { points, leftRot, rightRot, mirror };
}

function SpatialRotationGame({ onFinish }: { onFinish: (score: number) => void }) {
  const [phase, setPhase] = useState<"idle" | "run">("idle");
  const [remaining, setRemaining] = useState(SR_SECONDS);
  const [score, setScore] = useState(0);
  const [trialNo, setTrialNo] = useState(0);
  const [trial, setTrial] = useState<SRTrial | null>(null);
  // Which button was chosen + whether it was right, for the flash/shake feedback.
  const [feedback, setFeedback] = useState<{ choice: "same" | "mirror"; correct: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setInterval>>();
  const fbTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => { clearInterval(timer.current); clearTimeout(fbTimer.current); }, []);

  const begin = () => {
    setScore(0);
    setTrialNo(1);
    setTrial(makeSRTrial());
    setRemaining(SR_SECONDS);
    setPhase("run");
    timer.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(timer.current);
          setPhase("idle");
          setScore((s) => { onFinish(s); return s; });
          return 0;
        }
        return r - 1;
      });
    }, 1000);
  };

  const answer = (choice: "same" | "mirror") => {
    if (phase !== "run" || !trial || feedback) return;
    const correct = (choice === "mirror") === trial.mirror;
    if (correct) setScore((s) => s + 1);
    setFeedback({ choice, correct });
    fbTimer.current = setTimeout(() => {
      setFeedback(null);
      setTrial(makeSRTrial());
      setTrialNo((n) => n + 1);
    }, 320);
  };

  // Button style helper: teal flash when this button was the (correct) choice,
  // coral shake when it was the (wrong) choice, idle tile otherwise.
  const btnStyle = (choice: "same" | "mirror"): React.CSSProperties => {
    const chosen = feedback?.choice === choice;
    const good = chosen && feedback!.correct;
    const bad = chosen && !feedback!.correct;
    return {
      flex: 1, padding: "12px 0", borderRadius: 6,
      border: `1px solid ${bad ? C.bad : good ? C.good : C.tileBorder}`,
      background: good ? C.good : bad ? "rgba(194,80,72,0.3)" : C.tileIdle,
      color: good ? "#0a0e14" : C.primary,
      fontSize: 12.5, fontWeight: 600, cursor: feedback ? "default" : "pointer",
      transition: "background 0.12s, border-color 0.12s",
      animation: good ? "tilePulse 0.22s ease" : bad ? "shake 0.38s ease" : "none",
    };
  };

  return (
    <div>
      <p style={instructionLine}>
        Is the right shape the left one just rotated, or flipped (mirrored)? 90 seconds.
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
        <CountdownRing remaining={remaining} total={SR_SECONDS} />
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: C.secondary }}>Same or mirror?</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.accent }}>Shape Spinner</div>
        </div>
      </div>

      {phase === "idle" ? (
        <PrimaryButton onClick={begin}>Start</PrimaryButton>
      ) : (
        <>
          {/* Side-by-side shape display: LEFT | vs | RIGHT */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            height: 116, borderRadius: 10, marginBottom: 12,
            background: C.tileIdle, border: `1px solid ${C.tileBorder}`,
          }}>
            {trial && <SRShape points={trial.points} rotation={trial.leftRot} mirror={false} />}
            <span style={{ fontSize: 11, color: C.secondary, fontWeight: 600 }}>vs</span>
            {trial && <SRShape points={trial.points} rotation={trial.rightRot} mirror={trial.mirror} />}
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => answer("same")} disabled={!!feedback} style={btnStyle("same")}>
              Same (Rotated)
            </button>
            <button onClick={() => answer("mirror")} disabled={!!feedback} style={btnStyle("mirror")}>
              Mirror (Flipped)
            </button>
          </div>
        </>
      )}
      <StatusRow left={`Trial ${trialNo}`} right={`Score ${score}`} />
    </div>
  );
}

// Small shared helpers
function rand(n: number): number { return Math.floor(Math.random() * n); }
function shuffle<T>(arr: T[]): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// Root runner — routes to a game by kind, handles age gate + results view.
export function GameRunner() {
  const activeGameId = useAssessmentStore((s) => s.activeGameId);
  const closeRunner  = useAssessmentStore((s) => s.closeRunner);
  const addGameResult = useAssessmentStore((s) => s.addGameResult);
  const resultsForGame = useAssessmentStore((s) => s.resultsForGame);
  const playerAge = useAssessmentStore((s) => s.playerAge);
  const setPlayerAge = useAssessmentStore((s) => s.setPlayerAge);
  const selectedId = useBrainStore((s) => s.selectedId);

  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [ageInput, setAgeInput] = useState("");

  if (!activeGameId) return null;
  const game = cognitiveGameMap[activeGameId];
  if (!game) return null;

  const close = () => {
    setFinalScore(null);
    setAgeInput("");
    closeRunner();
  };

  const handleFinish = (score: number) => {
    setFinalScore(score);
    addGameResult({ gameId: game.id, regionId: selectedId ?? game.regionId, score, takenAt: Date.now() });
  };

  // Ask the player's age once (needed for the normative comparison).
  // COPPA: if the user indicated they are under 13 at the age gate, skip
  // the age question entirely and proceed without storing any age.
  const isMinorUser = localStorage.getItem("na_age_v1") === "minor";

  if (playerAge === null && !isMinorUser) {
    const age = parseInt(ageInput, 10);
    return (
      <RightPanel onClose={close}>
        <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>{game.name}</div>
        <p style={instructionLine}>
          One quick thing — your age lets us compare your score to others in your age group.
        </p>
        {/* Storage notice (ePrivacy transparency) */}
        <p style={{ ...instructionLine, fontSize: 10, opacity: 0.7, margin: "0 0 10px" }}>
          Your age and scores are stored in your browser only — never sent to any server.
          Clear browser site data to remove them.
        </p>
        <input
          type="number"
          value={ageInput}
          onChange={(e) => setAgeInput(e.target.value)}
          placeholder="Your age"
          min={13}
          max={120}
          style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px", marginBottom: 10, borderRadius: 6, border: `1px solid ${C.tileBorder}`, background: C.tileIdle, color: C.primary, fontSize: 13 }}
        />
        <PrimaryButton
          onClick={() => {
            if (age >= 13 && age <= 120) setPlayerAge(age);
          }}
          disabled={!(age >= 13 && age <= 120)}
        >
          Continue
        </PrimaryButton>
        {age >= 5 && age < 13 && (
          <p style={{ margin: "8px 0 0", fontSize: 10, color: C.secondary, textAlign: "center" }}>
            This feature is for users 13 and older.
          </p>
        )}
      </RightPanel>
    );
  }

  // Results view
  if (finalScore !== null) {
    // Minors skip the age prompt (COPPA), so playerAge may be null here — in
    // that case we simply omit the normative comparison.
    const comparison =
      playerAge !== null ? compareToNorm(game, finalScore, playerAge) : undefined;
    const history = resultsForGame(game.id);
    const unit = game.kind === "reaction-time" ? " ms" : "";
    const verdictColor =
      comparison?.verdict === "above" ? C.good :
      comparison?.verdict === "below" ? C.bad :
      C.accent;

    return (
      <RightPanel onClose={close}>
        <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 12 }}>{game.name}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 10 }}>
          <span style={{ fontSize: 34, fontWeight: 800, color: COLORS.highlight }}>{finalScore}{unit}</span>
        </div>
        {comparison && (
          <div style={{ fontSize: 12, lineHeight: 1.5, color: verdictColor, fontWeight: 600, marginBottom: 4 }}>
            {comparison.message}
          </div>
        )}
        <ProgressLine results={history} higherIsBetter={game.higherIsBetter} />
        <PrimaryButton onClick={() => setFinalScore(null)}>Play again</PrimaryButton>
      </RightPanel>
    );
  }

  // Active game view — route by kind
  return (
    <RightPanel onClose={close}>
      <div style={{ fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: C.accent, marginBottom: 4 }}>
        Brain challenge
      </div>
      <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 12, paddingRight: 18 }}>{game.name}</div>
      <GameByKind kind={game.kind} instructions={game.instructions} onFinish={handleFinish} />
    </RightPanel>
  );
}

// Routes a game kind to its interactive component, or a graceful placeholder.
function GameByKind({ kind, instructions, onFinish }: { kind: string; instructions: string; onFinish: (score: number) => void }) {
  switch (kind) {
    case "memory-span":          return <MemorySpanGame onFinish={onFinish} />;
    case "reaction-time":        return <ReactionTimeGame onFinish={onFinish} />;
    case "visual-memory-grid":   return <VisualMemoryGame onFinish={onFinish} />;
    case "sustained-attention":  return <SustainedAttentionGame onFinish={onFinish} />;
    case "verbal-fluency":       return <VerbalFluencyGame onFinish={onFinish} />;
    case "emotion-match":        return <EmotionMatchGame onFinish={onFinish} />;
    case "word-association":     return <WordAssociationGame onFinish={onFinish} />;
    case "spatial-rotation":     return <SpatialRotationGame onFinish={onFinish} />;
    default:
      return (
        <div style={{ fontSize: 13, lineHeight: 1.5, opacity: 0.85 }}>
          <p style={{ marginTop: 0, color: C.secondary }}>{instructions}</p>
          <p style={{ fontStyle: "italic", color: C.secondary }}>
            This challenge's interactive version is coming soon.
          </p>
        </div>
      );
  }
}
