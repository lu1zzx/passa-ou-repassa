import { db } from "./firebase.js";

import {
  doc,
  onSnapshot,
  runTransaction,
  updateDoc,
  arrayUnion
} from "https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";

const countdownSound = new Audio("sounds/countdown.mp3");
const buzzSound = new Audio("sounds/buzz.mp3");
const enterBtn = document.getElementById("enterBtn");
const teamName = document.getElementById("teamName");
const connectedTeam = document.getElementById("connectedTeam");
const question = document.getElementById("question");
const timer = document.getElementById("timer");
const buzzBtn = document.getElementById("buzzBtn");
const winner = document.getElementById("winner");
const changeTeam = document.getElementById("changeTeam");
const gameRef = doc(db, "game", "current");

let gameAtual = {};
let equipesPermitidas = [];

let minhaEquipe = localStorage.getItem("team") || "";


// =======================
// ENTRAR NA EQUIPE
// =======================
enterBtn.addEventListener("click", async () => {
  const nomeDigitado = teamName.value.trim();

  if (!nomeDigitado) {
    alert("Digite o nome da equipe");
    return;
  }

  if (!gameAtual?.teamAName || !gameAtual?.teamBName) {
    alert("Aguardando configuração do admin.");
    return;
  }

  equipesPermitidas = [
    gameAtual.teamAName || "",
    gameAtual.teamBName || ""
  ];

  if (!equipesPermitidas.includes(nomeDigitado)) {
    alert("⚠️ Equipe não autorizada.");
    return;
  }

  if (gameAtual?.connectedTeams?.includes(nomeDigitado)) {
    alert("⚠️ Esta equipe já está conectada em outro dispositivo.");
    return;
  }

  minhaEquipe = nomeDigitado;

  try {
    await updateDoc(gameRef, {
      connectedTeams: arrayUnion(minhaEquipe)
    });
  } catch (err) {
    console.log("Erro ao conectar equipe:", err);
    alert("Erro ao conectar equipe.");
    return;
  }

  localStorage.setItem("team", minhaEquipe);

  connectedTeam.innerHTML = `
    <div class="teamLabel">Equipe</div>
    <div class="teamConnected">${minhaEquipe}</div>
  `;

  teamName.style.display = "none";
  enterBtn.style.display = "none";
});

let ultimoSomContador = null;

// =======================
// AUTO LOGIN
// =======================
if (minhaEquipe !== "") {
  connectedTeam.innerHTML = `
    <div class="teamLabel">Equipe</div>
    <div class="teamConnected">${minhaEquipe}</div>
  `;

  teamName.style.display = "none";
  enterBtn.style.display = "none";
}


// =======================
// TEMPO REAL
// =======================
onSnapshot(gameRef, (snapshot) => {
  if (!snapshot.exists()) return;

  const game = snapshot.data();
  gameAtual = game;

  equipesPermitidas = [
    game.teamAName || "",
    game.teamBName || ""
  ];

  question.textContent = game.question || "";
  timer.textContent = game.countdown ?? 0;

if (
    game.countdown > 0 &&
    game.countdown <= 5 &&
    game.countdown !== ultimoSomContador
) {
    ultimoSomContador = game.countdown;

    countdownSound.currentTime = 0;
    countdownSound.play();
}

  if (game.winner) {
      winner.innerHTML = `
     <div class="winnerLabel">⚡ Primeiro a bater</div>
     <div class="winnerTeam">${game.winner}</div>
`;
  } else {
    winner.textContent = "";
  }

buzzBtn.disabled = !game.buzzEnabled;

if (game.buzzEnabled) {
    buzzBtn.classList.add("enabled");
} else {
    buzzBtn.classList.remove("enabled");
}
});


// =======================
// BUZZ BUTTON
// =======================
buzzBtn.addEventListener("click", async () => {
  if (!minhaEquipe) {
    alert("Entre primeiro.");
    return;
  }

  try {
    await runTransaction(db, async (transaction) => {
      const gameDoc = await transaction.get(gameRef);

      if (!gameDoc.exists()) return;

      const game = gameDoc.data();

      if (!game) return;

      if (!game.buzzEnabled) return;
      if (game.winner) return;

      if (game.answeredTeams?.includes(minhaEquipe)) return;

transaction.update(gameRef, {
  winner: minhaEquipe,
  buzzEnabled: false,
  status: "answering"
});

buzzSound.currentTime = 0;
buzzSound.play();
    });
  } catch (err) {
    console.log("Erro no buzz:", err);
  }
});


// =======================
// TROCAR EQUIPE
// =======================
changeTeam.addEventListener("click", () => {
  localStorage.removeItem("team");
  location.reload();
});

document.addEventListener("keydown", (event) => {
  if (event.code === "Space" && !event.repeat) {
    event.preventDefault();

    const buzzBtn = document.getElementById("buzzBtn");

    if (buzzBtn && !buzzBtn.disabled) {
      buzzBtn.classList.add("btn-clicked");

      buzzBtn.click();

      setTimeout(() => {
        buzzBtn.classList.remove("btn-clicked");
      }, 120);
    }
  }
});