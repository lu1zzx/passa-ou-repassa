import { db } from "./firebase.js";

import {
  doc,
  updateDoc,
  onSnapshot,
  arrayRemove
} from "https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";

const showQuestion = document.getElementById("showQuestion");
const nextRound = document.getElementById("nextRound");
const questionInput = document.getElementById("questionInput");

const winner = document.getElementById("winner");

const scoreA = document.getElementById("scoreA");
const scoreB = document.getElementById("scoreB");

const plusA = document.getElementById("plusA");
const minusA = document.getElementById("minusA");
const plusB = document.getElementById("plusB");
const minusB = document.getElementById("minusB");

const releaseTeamA = document.getElementById("releaseTeamA");
const releaseTeamB = document.getElementById("releaseTeamB");

const captureTeams = document.getElementById("captureTeams");

const correctBtn = document.getElementById("correctBtn");
const wrongBtn = document.getElementById("wrongBtn");

const teamAStatus = document.getElementById("teamAStatus");
const teamBStatus = document.getElementById("teamBStatus");

const panelStatus = document.getElementById("panelStatus");

const gameRef = doc(db, "game", "current");

let gameAtual = {};

// 🔥 SEGURANÇA: snapshot protegido
onSnapshot(gameRef, (snapshot) => {
  if (!snapshot.exists()) return;

  const game = snapshot.data();
  if (!game) return;

  gameAtual = game;

  winner.textContent = game.winner || "Nenhum";

  scoreA.innerHTML = `
    <div class="team-name">${game.teamAName || "Equipe A"}</div>
    <div class="team-score">${game.teamAScore || 0}</div>
  `;

  scoreB.innerHTML = `
    <div class="team-name">${game.teamBName || "Equipe B"}</div>
    <div class="team-score">${game.teamBScore || 0}</div>
  `;

  releaseTeamA.textContent =
    "🔓 Liberar " + (game.teamAName || "Equipe 1");

  releaseTeamB.textContent =
    "🔓 Liberar " + (game.teamBName || "Equipe 2");

  const equipeAConectada =
    game.connectedTeams?.includes(game.teamAName);

  const equipeBConectada =
    game.connectedTeams?.includes(game.teamBName);

  teamAStatus.textContent = equipeAConectada
    ? "🟢 Conectada"
    : "🔴 Desconectada";

  teamBStatus.textContent = equipeBConectada
    ? "🟢 Conectada"
    : "🔴 Desconectada";
});


// =====================
// PERGUNTA + COUNTDOWN
// =====================
showQuestion.addEventListener("click", async () => {
  if (!questionInput.value.trim()) return;

  let contador = 5;

  await updateDoc(gameRef, {
    question: questionInput.value,
    buzzEnabled: false,
    winner: "",
    countdown: 5,
    status: "countdown",
    answeredTeams: []
  });

  const intervalo = setInterval(async () => {
    contador--;

    await updateDoc(gameRef, {
      countdown: contador
    });

    if (contador <= 0) {
      clearInterval(intervalo);

      await updateDoc(gameRef, {
        countdown: 0,
        buzzEnabled: true
      });
    }
  }, 1000);
});


// =====================
// PLACAR
// =====================
plusA.addEventListener("click", async () => {
  await updateDoc(gameRef, {
    teamAScore: (gameAtual.teamAScore || 0) + 1
  });
});

minusA.addEventListener("click", async () => {
  await updateDoc(gameRef, {
    teamAScore: Math.max(0, (gameAtual.teamAScore || 0) - 1)
  });
});

plusB.addEventListener("click", async () => {
  await updateDoc(gameRef, {
    teamBScore: (gameAtual.teamBScore || 0) + 1
  });
});

minusB.addEventListener("click", async () => {
  await updateDoc(gameRef, {
    teamBScore: Math.max(0, (gameAtual.teamBScore || 0) - 1)
  });
});


// =====================
// PRÓXIMA RODADA
// =====================
nextRound.addEventListener("click", async () => {
  await updateDoc(gameRef, {
    question: "Aguardando pergunta...",
    winner: "",
    buzzEnabled: false,
    countdown: 5,
    status: "waiting",
    answeredTeams: []
  });
});


// =====================
// CORRETO
// =====================
correctBtn.addEventListener("click", async () => {
  if (!gameAtual.winner) return alert("Ninguém respondeu ainda.");

  if (gameAtual.winner === gameAtual.teamAName) {
    await updateDoc(gameRef, {
      teamAScore: (gameAtual.teamAScore || 0) + 1,
      winner: "",
      buzzEnabled: false,
      status: "correct"
    });
  }

  else if (gameAtual.winner === gameAtual.teamBName) {
    await updateDoc(gameRef, {
      teamBScore: (gameAtual.teamBScore || 0) + 1,
      winner: "",
      buzzEnabled: false,
      status: "correct"
    });
  }
});


// =====================
// ERRADO
// =====================
wrongBtn.addEventListener("click", async () => {
  if (!gameAtual.winner) return alert("Ninguém respondeu ainda.");

  const equipesErradas = [
    ...(gameAtual.answeredTeams || []),
    gameAtual.winner
  ];

  if (equipesErradas.length >= 2) {
    await updateDoc(gameRef, {
      winner: "",
      buzzEnabled: false,
      status: "waiting",
      answeredTeams: equipesErradas
    });

    return alert("As duas equipes erraram.");
  }

  await updateDoc(gameRef, {
    winner: "",
    buzzEnabled: true,
    status: "waiting",
    answeredTeams: equipesErradas
  });
});


// =====================
// REGISTRAR EQUIPES
// =====================
captureTeams.addEventListener("click", async () => {
  const equipeA = prompt("Digite o nome da primeira equipe:");
  if (!equipeA) return;

  const equipeB = prompt("Digite o nome da segunda equipe:");
  if (!equipeB) return;

  await updateDoc(gameRef, {
    teamAName: equipeA,
    teamBName: equipeB,
    teamAScore: 0,
    teamBScore: 0,
    connectedTeams: []
  });

  alert("Equipes registradas.");
});


// =====================
// LIBERAR EQUIPES
// =====================
releaseTeamA.addEventListener("click", async () => {
  if (!gameAtual.teamAName) return;

  await updateDoc(gameRef, {
    connectedTeams: arrayRemove(gameAtual.teamAName)
  });

  alert(gameAtual.teamAName + " foi liberada.");
});

releaseTeamB.addEventListener("click", async () => {
  if (!gameAtual.teamBName) return;

  await updateDoc(gameRef, {
    connectedTeams: arrayRemove(gameAtual.teamBName)
  });

  alert(gameAtual.teamBName + " foi liberada.");
});