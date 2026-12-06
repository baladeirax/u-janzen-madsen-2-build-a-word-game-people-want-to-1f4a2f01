// Blend Lab game state: rounds, timer, scoring, attempts, hints and the
// lab notebook. No DOM work here — render.js draws whatever this holds.
import { pickRounds } from "./words.js";
import { makeRng, shuffleWith } from "./rng.js";

export const ROUND_SECONDS = 25;
export const MAX_ATTEMPTS = 3;
export const TOTAL_ROUNDS = 10;
export const HINT_COST = 25;

/** Wordle-style feedback for one guess against the answer.
 *  Returns one of "green" | "amber" | "grey" per letter. */
export function scoreGuess(guess, answer) {
  const marks = new Array(guess.length).fill("grey");
  const remaining = {};
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) marks[i] = "green";
    else remaining[answer[i]] = (remaining[answer[i]] || 0) + 1;
  }
  for (let i = 0; i < guess.length; i++) {
    if (marks[i] === "green") continue;
    const letter = guess[i];
    if (remaining[letter] > 0) {
      marks[i] = "amber";
      remaining[letter] -= 1;
    }
  }
  return marks;
}

/** Points for solving a round: base + time bonus + streak bonus. */
export function roundPoints(secondsLeft, streak) {
  return 100 + secondsLeft * 2 + streak * 10;
}

export function createGame(seed) {
  const rng = makeRng(seed);
  const rounds = pickRounds((items) => shuffleWith(items, rng));
  return {
    seed,
    rounds,
    roundIndex: 0,
    screen: "start", // "start" | "play" | "end"
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    guessesMade: 0,
    correctGuesses: 0,
    input: "",
    attempts: [], // { word, marks } for the current round
    hintUsed: false,
    hintLetter: "",
    secondsLeft: ROUND_SECONDS,
    notebook: [], // { blend, parts, points }
    message: "",
  };
}

export function currentRound(game) {
  return game.rounds[game.roundIndex];
}

export function answerOf(game) {
  return currentRound(game).blend.toUpperCase();
}

/** Start (or restart) a game: back to round 1 with a fresh score. */
export function startGame(game) {
  game.roundIndex = 0;
  game.screen = "play";
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.solved = 0;
  game.guessesMade = 0;
  game.correctGuesses = 0;
  game.notebook = [];
  beginRound(game);
}

/** Reset the per-round fields for the round at game.roundIndex. */
export function beginRound(game) {
  game.input = "";
  game.attempts = [];
  game.hintUsed = false;
  game.hintLetter = "";
  game.secondsLeft = ROUND_SECONDS;
  game.message = "";
}

/** Type one letter into the answer beaker (ignored when full). */
export function typeLetter(game, letter) {
  if (game.screen !== "play") return;
  const answer = answerOf(game);
  const locked = game.hintUsed ? 1 : 0;
  if (game.input.length + locked >= answer.length) return;
  game.input += letter.toUpperCase();
}

/** Delete the last typed letter (never the hint-locked first letter). */
export function backspace(game) {
  if (game.screen !== "play") return;
  game.input = game.input.slice(0, -1);
}

/** Submit the current input as a guess. Returns "solved" | "wrong" | "failed" | "short" | null. */
export function submitGuess(game) {
  if (game.screen !== "play") return null;
  const answer = answerOf(game);
  const guess = (game.hintUsed ? game.hintLetter : "") + game.input;
  if (guess.length !== answer.length) {
    game.message = `The blend is ${answer.length} letters long.`;
    return "short";
  }
  game.guessesMade += 1;
  const marks = scoreGuess(guess, answer);
  game.attempts.push({ word: guess, marks });
  if (guess === answer) {
    game.correctGuesses += 1;
    const points = roundPoints(game.secondsLeft, game.streak);
    game.score += points;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.solved += 1;
    const round = currentRound(game);
    game.notebook.push({ blend: round.blend, parts: round.parts, points });
    game.message = `Fused! +${points} pts`;
    return "solved";
  }
  if (game.attempts.length >= MAX_ATTEMPTS) {
    game.streak = 0;
    game.message = `Out of tries — it was ${answer}.`;
    return "failed";
  }
  game.message = `${MAX_ATTEMPTS - game.attempts.length} ${MAX_ATTEMPTS - game.attempts.length === 1 ? "try" : "tries"} left.`;
  game.input = "";
  return "wrong";
}

/** Reveal the first letter of the blend for 25 points (once per round). */
export function useHint(game) {
  if (game.screen !== "play" || game.hintUsed) return false;
  if (game.score < HINT_COST) return false;
  game.score -= HINT_COST;
  game.hintUsed = true;
  game.hintLetter = answerOf(game)[0];
  game.message = `Hint: it starts with ${game.hintLetter}.`;
  return true;
}

/** Give up on this round: reveal the answer, break the streak, move on. */
export function skipRound(game) {
  if (game.screen !== "play") return;
  game.streak = 0;
  game.message = `Skipped — it was ${answerOf(game)}.`;
  advance(game);
}

/** Move to the next round, or to the end screen after round 10. */
export function advance(game) {
  if (game.roundIndex + 1 >= TOTAL_ROUNDS) {
    game.screen = "end";
    return;
  }
  game.roundIndex += 1;
  beginRound(game);
}

/** Tick the round clock down one second; returns true when time runs out. */
export function tick(game) {
  if (game.screen !== "play") return false;
  game.secondsLeft -= 1;
  if (game.secondsLeft <= 0) {
    game.secondsLeft = 0;
    game.streak = 0;
    game.message = `Time! It was ${answerOf(game)}.`;
    advance(game);
    return true;
  }
  return false;
}

/** End-of-game grade from the share of rounds solved. */
export function gradeFor(game) {
  const share = game.solved / TOTAL_ROUNDS;
  if (share >= 0.9) return "S";
  if (share >= 0.7) return "A";
  if (share >= 0.5) return "B";
  if (share >= 0.3) return "C";
  return "D";
}

export function accuracyOf(game) {
  if (game.guessesMade === 0) return 0;
  return Math.round((game.correctGuesses / game.guessesMade) * 100);
}
