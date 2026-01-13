const board = document.getElementById("board");
const statusText = document.getElementById("status");
const foundCountText = document.getElementById("foundCount");
const retryBtn = document.getElementById("retryBtn");

let layout = [];
let found = 0;
let gameOver = false;
let canCashOut = false;
let timer;
let timeLeft = 30;


startGame();

function startGame() {
  board.innerHTML = "";
  layout = [];
  found = 0;
  gameOver = false;

  statusText.innerText = "";
  foundCountText.innerText = "0";
  retryBtn.classList.add("d-none");

  // 15 vasos + 10 minas
  layout = Array(15).fill("cup")
    .concat(Array(10).fill("mine"))
    .sort(() => Math.random() - 0.5);

  layout.forEach(item => {
    const tile = document.createElement("div");
    tile.classList.add("tile");
    tile.onclick = () => reveal(tile, item);
    board.appendChild(tile);
  });
  canCashOut = false;

}

function reveal(tile, item) {
  if (gameOver) return;

  tile.style.pointerEvents = "none";

  // 💣 BOMBA → PIERDE TODO
  if (item === "mine") {
    gameOver = true;
    clearInterval(timer);

    tile.classList.add("mine");
    tile.innerHTML = "💣";

    statusText.innerText = "💥 Tocaste una bomba. PERDISTE TODO.";
    revealAll();
    retryBtn.classList.remove("d-none");
    return;
  }

  // 🍧 VASO
  tile.classList.add("safe");
  tile.innerHTML = `<img src="img/vaso.png" class="cup-img">`;

  found++;
  foundCountText.innerText = found;

  // 🎯 EXACTAMENTE AL LLEGAR A 3
  if (found === 3 && !canCashOut) {
    canCashOut = true;
    gameOver = true;
    clearInterval(timer);

    // ⏱️ Espera micro-tick para que el DOM respire
    setTimeout(() => {
      const modalEl = document.getElementById("decisionModal");
      const modal = new bootstrap.Modal(modalEl, {
        backdrop: "static",
        keyboard: false
      });
      modal.show();
    }, 50);

    return;
  }

  // 🏆 LLEGÓ A 6
  if (found === 6) {
    gameOver = true;
    clearInterval(timer);

    statusText.innerText = "🏆 ¡Ganaste un GRANIZADO GRANDE!";
    revealAll();
    retryBtn.classList.remove("d-none");
  }
}


function cashOut() {
  const modal = bootstrap.Modal.getInstance(
    document.getElementById("decisionModal")
  );
  modal.hide();

  statusText.innerText = "🎉 Ganaste un GRANIZADO PEQUEÑO";
  gameOver = true;
  revealAll();
  retryBtn.classList.remove("d-none");
}


function continueGame() {
  const modal = bootstrap.Modal.getInstance(
    document.getElementById("decisionModal")
  );
  modal.hide();

  statusText.innerText = "🔥 Vas por el GRANIZADO GRANDE";
  gameOver = false;

  document.querySelectorAll(".tile").forEach(t => {
    if (!t.classList.contains("safe")) {
      t.style.pointerEvents = "auto";
    }
  });

  timer = setInterval(() => {
    timeLeft--;
    document.getElementById("time").innerText = timeLeft;

    if (timeLeft <= 0) {
      clearInterval(timer);
      gameOver = true;
      statusText.innerText = "⏱️ Tiempo agotado. PERDISTE TODO.";
      revealAll();
      retryBtn.classList.remove("d-none");
    }
  }, 1000);
}



function revealAll() {
  document.querySelectorAll(".tile").forEach((tile, i) => {
    tile.style.pointerEvents = "none";

    if (layout[i] === "mine") {
      tile.classList.add("mine");
      tile.innerHTML = "💣";
    } else {
      tile.classList.add("safe");
      tile.innerHTML = `<img src="img/vaso.png" class="cup-img">`;
    }
  });
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
}

window.addEventListener("load", () => {
  const preloader = document.getElementById("preloader");

  setTimeout(() => {
    preloader.style.opacity = "0";

    setTimeout(() => {
      preloader.style.display = "none";
      startGame();
    }, 400);
  }, 5000); // 5 segundos
});



