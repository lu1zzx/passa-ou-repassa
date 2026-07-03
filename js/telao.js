import { db } from "./firebase.js";

import {
  doc,
  onSnapshot
}

from

"https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";

const question = document.getElementById("question");

const timer = document.getElementById("timer");

const winner = document.getElementById("winner");

const scoreA = document.getElementById("scoreA");

const scoreB = document.getElementById("scoreB");

const gameRef = doc(db, "game", "current");

onSnapshot(gameRef, (snapshot) => {

  const game = snapshot.data();

  question.textContent = game.question;

  timer.textContent = game.countdown;

  winner.textContent = game.winner || "Nenhum";

  scoreA.textContent = `Equipe 1: ${game.scoreA}`;

  scoreB.textContent = `Equipe 2: ${game.scoreB}`;

});