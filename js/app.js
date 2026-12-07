import { Arena } from "./arena.js";
import { pickRandomAbilityId } from "./abilities.js";

const COLORS = [
  "#2563eb", "#dc2626", "#16a34a", "#9333ea",
  "#ea580c", "#0891b2", "#db2777", "#4f46e5"
];

const students = [
  { id: 1, name: "Jan Novák", initials: "JN", color: COLORS[0], ability: pickRandomAbilityId() },
  { id: 2, name: "Eva Svobodová", initials: "ES", color: COLORS[1], ability: pickRandomAbilityId() },
  { id: 3, name: "Petr Dvořák", initials: "PD", color: COLORS[2], ability: pickRandomAbilityId() },
  { id: 4, name: "Lucie Černá", initials: "LČ", color: COLORS[3], ability: pickRandomAbilityId() },
  { id: 5, name: "Tomáš Král", initials: "TK", color: COLORS[4], ability: pickRandomAbilityId() },
  { id: 6, name: "Anna Procházková", initials: "AP", color: COLORS[5], ability: pickRandomAbilityId() }
];

let eliminated = [];

const form = document.getElementById("addStudentForm");
const input = document.getElementById("studentInput");
const list = document.getElementById("studentList");
const eliminatedList = document.getElementById("eliminatedList");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const arenaPanel = document.getElementById("arenaPanel");
const winnerBox = document.getElementById("winnerBox");
const canvas = document.getElementById("arenaCanvas");

function makeInitials(fullName) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function assignNewRoundAbilities() {
  for (const s of students) {
    s.ability = pickRandomAbilityId(s.ability);
  }
}

function renderEliminated() {
  eliminatedList.innerHTML = "";
  if (eliminated.length === 0) {
    const li = document.createElement("li");
    li.className = "eliminated-empty";
    li.textContent = "Zatím nikdo nevypadl.";
    eliminatedList.appendChild(li);
    return;
  }

  eliminated.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "eliminated-chip";

    const dot = document.createElement("span");
    dot.className = "eliminated-dot";
    dot.style.background = item.color;

    const text = document.createElement("span");
    text.textContent = `${index + 1}. ${item.name}`;

    li.append(dot, text);
    eliminatedList.appendChild(li);
  });
}

function resetEliminated() {
  eliminated = [];
  renderEliminated();
}

const arena = new Arena(canvas, {
  onEliminate: (bubble) => {
    if (!bubble || eliminated.some((e) => e.id === bubble.id)) return;
    eliminated.push({
      id: bubble.id,
      name: bubble.name,
      color: bubble.color
    });
    renderEliminated();
  },
  onWinner: (winner) => {
    startBtn.disabled = students.length < 2;
    if (winner) {
      winnerBox.hidden = false;
      winnerBox.textContent = `Vyhrál/a: ${winner.name} — jde na zkoušení`;
    }
  }
});

function renderList() {
  list.innerHTML = "";
  students.forEach((s) => {
    const li = document.createElement("li");
    li.className = "student-item";

    const meta = document.createElement("div");
    meta.className = "student-meta";

    const bubble = document.createElement("span");
    bubble.className = "mini-bubble";
    bubble.style.background = s.color;
    bubble.textContent = s.initials;

    const nameSpan = document.createElement("span");
    nameSpan.innerHTML = `<strong>${s.name}</strong>`;

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "remove-btn";
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", () => {
      const idx = students.findIndex((item) => item.id === s.id);
      if (idx !== -1) {
        students.splice(idx, 1);
        renderList();
        resetEliminated();
        arena.loadStudents(students);
      }
    });

    meta.append(bubble, nameSpan);
    li.append(meta, delBtn);
    list.appendChild(li);
  });

  startBtn.disabled = students.length < 2;
}

fullscreenBtn.addEventListener("click", async () => {
  if (!document.fullscreenElement) {
    await arenaPanel.requestFullscreen?.();
  } else {
    await document.exitFullscreen?.();
  }
});

document.addEventListener("fullscreenchange", () => {
  fullscreenBtn.textContent = document.fullscreenElement
    ? "Ukončit celou obrazovku"
    : "Celá obrazovka";
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = input.value.trim();
  if (!name) return;

  students.push({
    id: Date.now() + Math.random(),
    name,
    initials: makeInitials(name),
    color: COLORS[students.length % COLORS.length],
    ability: pickRandomAbilityId()
  });

  input.value = "";
  input.focus();
  winnerBox.hidden = true;
  renderList();
  resetEliminated();
  arena.loadStudents(students);
});

startBtn.addEventListener("click", () => {
  winnerBox.hidden = true;
  startBtn.disabled = true;
  resetEliminated();
  assignNewRoundAbilities();
  arena.loadStudents(students);
  arena.start();
});

resetBtn.addEventListener("click", () => {
  winnerBox.hidden = true;
  resetEliminated();
  assignNewRoundAbilities();
  arena.loadStudents(students);
  startBtn.disabled = students.length < 2;
});

renderList();
renderEliminated();
arena.loadStudents(students);