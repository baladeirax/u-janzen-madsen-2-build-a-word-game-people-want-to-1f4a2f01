// Blend Lab rendering: draws the whole game state into the DOM. Pure
// presentation — every decision lives in game.js.
import {
  ROUND_SECONDS,
  MAX_ATTEMPTS,
  TOTAL_ROUNDS,
  HINT_COST,
  currentRound,
  answerOf,
  gradeFor,
  accuracyOf,
} from "./game.js";

const FLASK_COLORS = ["#2dd4a7", "#f59e0b", "#a78bfa"];

const $ = (id) => document.getElementById(id);

function flaskHtml(word, i) {
  const color = FLASK_COLORS[i % FLASK_COLORS.length];
  return `<div class="flask">
    <div class="flask-word">${word.toUpperCase()}</div>
    <div class="flask-tag">INGREDIENT ${i + 1}</div>
    <div class="flask-liquid" style="background:${color}"></div>
  </div>`;
}

function renderFlasks(game) {
  const round = currentRound(game);
  $("flasks").innerHTML = round.parts.map(flaskHtml).join('<div class="flask-plus" style="font-size:34px;color:#5eead4;font-weight:900">+</div>');
}

function renderSlots(game) {
  const answer = answerOf(game);
  let html = "";
  for (let i = 0; i < answer.length; i++) {
    if (game.hintUsed && i === 0) {
      html += `<div class="slot hint-lock">${game.hintLetter}</div>`;
    } else {
      const idx = i - (game.hintUsed ? 1 : 0);
      const letter = idx >= 0 ? game.input[idx] || "" : "";
      html += `<div class="slot${letter ? " filled" : ""}">${letter}</div>`;
    }
  }
  $("slots").innerHTML = html;
}

function renderGuesses(game) {
  if (game.attempts.length === 0 && !game.message) {
    $("guesses").innerHTML = `<div class="guess-note">Type your blend, press Enter. ${MAX_ATTEMPTS} tries a round.</div>`;
    return;
  }
  let html = game.attempts.map((attempt) => {
    const tiles = attempt.word.split("").map((letter, i) =>
      `<div class="tile ${attempt.marks[i]}">${letter}</div>`).join("");
    return `<div class="guess-row"><span class="word">${attempt.word}</span>${tiles}</div>`;
  }).join("");
  if (game.message) html += `<div class="guess-note">${game.message}</div>`;
  $("guesses").innerHTML = html;
}

const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

function renderKeyboard(game) {
  const used = {};
  for (const attempt of game.attempts) {
    attempt.word.split("").forEach((letter, i) => {
      const mark = attempt.marks[i];
      const rank = { grey: 0, amber: 1, green: 2 };
      if (!used[letter] || rank[mark] > rank[used[letter]]) used[letter] = mark;
    });
  }
  $("keyboard").innerHTML = KEY_ROWS.map((row) => {
    const keys = row.split("").map((letter) => {
      const cls = used[letter] ? ` used-${used[letter]}` : "";
      return `<button class="key${cls}" data-key="${letter}">${letter}</button>`;
    }).join("");
    return `<div class="kb-row">${keys}</div>`;
  }).join("") + `<div class="kb-row">
    <button class="key wide" data-key="BACKSPACE">⌫ DEL</button>
    <button class="key wide" data-key="ENTER">⏎ FUSE</button>
  </div>`;
  $("keyboard").querySelectorAll(".key").forEach((button) => {
    button.addEventListener("click", () => window.__blendKey(button.dataset.key));
  });
}

function renderNotebook(game) {
  if (game.notebook.length === 0) {
    $("notebook-list").innerHTML = `<div class="notebook-empty">No blends yet.<br>Solve a word and it lands here.</div>`;
    return;
  }
  $("notebook-list").innerHTML = game.notebook.map((entry) =>
    `<div class="notebook-entry"><b>${entry.blend.toUpperCase()}</b> — ${entry.parts.join(" + ")}<span class="pts">+${entry.points}</span></div>`
  ).join("");
}

function renderTopbar(game) {
  $("score").textContent = game.score;
  $("round").textContent = `${game.roundIndex + 1} / ${TOTAL_ROUNDS}`;
  $("streak").textContent = `🔥 ${game.streak}`;
  const bar = $("timerbar");
  const share = game.secondsLeft / ROUND_SECONDS;
  bar.style.width = `${Math.max(0, share * 100)}%`;
  bar.classList.toggle("low", game.secondsLeft <= 5);
  $("timertext").textContent = `${game.secondsLeft}s`;
}

function startOverlayHtml() {
  return `<h1>⚗️ BLEND LAB</h1>
  <h2>Fuse two words into one</h2>
  <p><b>The twist:</b> every answer is a real portmanteau — two (sometimes three) words melted into one. You get the ingredients and a clue. Type the blend.</p>
  <p><b>How a round works:</b> 25 seconds on the clock, 3 tries. After each guess every letter lights up: green means the right letter in the right spot, amber means it is in the word but in the wrong spot, grey means it is not in the word at all.</p>
  <p><b>Scoring:</b> 100 points per solve, plus a time bonus and a streak bonus. A hint (−25 pts) locks in the first letter. Skip a word you cannot crack — but your streak breaks.</p>
  <div class="example">SMOKE + FOG &nbsp;→&nbsp; <b>SMOG</b> &nbsp;·&nbsp; “a grey haze hanging over a city”</div>
  <p><b>Controls:</b> type letters on your keyboard, Enter to fuse, Backspace to delete, H for a hint, N to skip — or click the on-screen keys.</p>
  <button class="big-btn" id="start-btn">▶ START FUSING</button>`;
}

function endOverlayHtml(game) {
  const grade = gradeFor(game);
  const accuracy = accuracyOf(game);
  return `<h1>🧪 LAB REPORT</h1>
  <h2>You fused ${game.solved} of ${TOTAL_ROUNDS} blends</h2>
  <div class="grade">${grade}</div>
  <div class="result-grid">
    <div class="result-cell"><div class="num">${game.score}</div><div class="lbl">SCORE</div></div>
    <div class="result-cell"><div class="num">${game.solved}/${TOTAL_ROUNDS}</div><div class="lbl">SOLVED</div></div>
    <div class="result-cell"><div class="num">${game.bestStreak}</div><div class="lbl">BEST STREAK</div></div>
    <div class="result-cell"><div class="num">${accuracy}%</div><div class="lbl">ACCURACY</div></div>
  </div>
  <p>Best blends this run: ${game.notebook.length ? game.notebook.slice(0, 5).map((e) => e.blend.toUpperCase()).join(", ") : "none yet — the lab awaits."}</p>
  <button class="big-btn" id="again-btn">↻ PLAY AGAIN</button>`;
}

export function render(game) {
  renderTopbar(game);
  renderFlasks(game);
  renderSlots(game);
  $("clue").textContent = `“${currentRound(game).clue}”`;
  renderGuesses(game);
  renderKeyboard(game);
  renderNotebook(game);
  $("hint-btn").disabled = game.hintUsed || game.score < HINT_COST;
  $("hint-btn").textContent = `💡 HINT −${HINT_COST} pts (H)`;
  const overlay = $("overlay");
  const card = $("overlay-card");
  if (game.screen === "start") {
    overlay.classList.remove("hidden");
    card.innerHTML = startOverlayHtml();
    $("start-btn").addEventListener("click", () => window.__blendStart());
  } else if (game.screen === "end") {
    overlay.classList.remove("hidden");
    card.innerHTML = endOverlayHtml(game);
    $("again-btn").addEventListener("click", () => window.__blendStart());
  } else {
    overlay.classList.add("hidden");
  }
}
