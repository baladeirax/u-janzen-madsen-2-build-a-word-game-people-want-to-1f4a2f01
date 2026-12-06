// Blend Lab entry point: reads ?shot= and ?seed=, wires the keyboard,
// mouse and buttons, runs the round clock, and renders every frame.
import { WORDS } from "./words.js";
import { makeRng, shuffleWith } from "./rng.js";
import {
  createGame,
  startGame,
  typeLetter,
  backspace,
  submitGuess,
  useHint,
  skipRound,
  advance,
  tick,
  scoreGuess,
} from "./game.js";
import { render } from "./render.js";

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get("seed") || "1") || 1;
const shot = params.get("shot") || "";

const game = createGame(seed);
let clockId = null;
let advanceId = null;

function stopClock() {
  if (clockId !== null) {
    clearInterval(clockId);
    clockId = null;
  }
}

function startClock() {
  stopClock();
  clockId = setInterval(() => {
    const timedOut = tick(game);
    render(game);
    if (timedOut) {
      stopClock();
      scheduleAdvance();
    }
  }, 1000);
}

function scheduleAdvance() {
  if (advanceId !== null) clearTimeout(advanceId);
  advanceId = setTimeout(() => {
    advanceId = null;
    advance(game);
    render(game);
    if (game.screen === "play" && !shot) startClock();
  }, 1400);
}

function submitAndMaybeAdvance() {
  const result = submitGuess(game);
  render(game);
  if (result === "solved" || result === "failed") {
    stopClock();
    scheduleAdvance();
  }
  return result;
}

function handleKey(raw) {
  if (game.screen === "start" || game.screen === "end") {
    if (raw === "ENTER" || raw === " ") startGame(game);
    render(game);
    if (game.screen === "play" && !shot) startClock();
    return;
  }
  if (raw === "ENTER") {
    submitAndMaybeAdvance();
  } else if (raw === "BACKSPACE") {
    backspace(game);
    render(game);
  } else if (raw === "H") {
    useHint(game);
    render(game);
  } else if (raw === "N") {
    stopClock();
    skipRound(game);
    render(game);
    if (game.screen === "play" && !shot) startClock();
  } else if (/^[A-Z]$/.test(raw)) {
    typeLetter(game, raw);
    render(game);
  }
}

window.__blendKey = handleKey;
window.__blendStart = () => {
  startGame(game);
  render(game);
  if (!shot) startClock();
};

document.getElementById("submit-btn").addEventListener("click", submitAndMaybeAdvance);
document.getElementById("hint-btn").addEventListener("click", () => {
  useHint(game);
  render(game);
});
document.getElementById("skip-btn").addEventListener("click", () => {
  stopClock();
  skipRound(game);
  render(game);
  if (game.screen === "play" && !shot) startClock();
});
document.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const key = event.key.toUpperCase();
  if (key === "ENTER" || key === "BACKSPACE" || key === " " || /^[A-Z]$/.test(key)) {
    event.preventDefault();
    handleKey(key === " " ? " " : key);
  }
});

// ---- deterministic screenshot states (the same ?shot= pattern the kit's
// starter uses): each one is the game itself rendering a fixed state. ----
function applyShot() {
  if (shot === "play") {
    // Round 3, mid-guess: the BRUNCH round with one scored guess behind it.
    const brunch = WORDS.find((w) => w.blend === "brunch");
    game.screen = "play";
    game.roundIndex = 2;
    game.rounds[2] = brunch;
    game.score = 340;
    game.streak = 2;
    game.bestStreak = 2;
    game.solved = 2;
    game.secondsLeft = 18;
    game.attempts = [{ word: "BRANCH", marks: scoreGuess("BRANCH", "BRUNCH") }];
    game.input = "BRUN";
    game.notebook = [
      { blend: "smog", parts: ["smoke", "fog"], points: 130 },
      { blend: "motel", parts: ["motor", "hotel"], points: 150 },
    ];
    game.message = "2 tries left.";
  } else if (shot === "end") {
    // A finished run: 8 of 10 blends fused, grade A.
    game.screen = "end";
    game.score = 1240;
    game.solved = 8;
    game.bestStreak = 5;
    game.streak = 0;
    game.guessesMade = 15;
    game.correctGuesses = 11;
    game.notebook = [
      { blend: "smog", parts: ["smoke", "fog"], points: 130 },
      { blend: "brunch", parts: ["breakfast", "lunch"], points: 150 },
      { blend: "motel", parts: ["motor", "hotel"], points: 140 },
      { blend: "blog", parts: ["web", "log"], points: 160 },
      { blend: "ginormous", parts: ["gigantic", "enormous"], points: 170 },
    ];
  }
  // shot=start (or none) leaves the how-to screen up, as the game opens.
}

applyShot();
render(game);
if (game.screen === "play" && !shot) startClock();
