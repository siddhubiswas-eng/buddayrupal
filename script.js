const body = document.body;
const actionButton = document.getElementById("actionButton");
const replayButton = document.getElementById("replayButton");
const song = document.getElementById("birthdaySong");
const progressDots = Array.from(document.querySelectorAll(".progress span"));
const confettiCanvas = document.getElementById("confettiCanvas");
const fireworkCanvas = document.getElementById("fireworkCanvas");
const confettiCtx = confettiCanvas.getContext("2d");
const fireworkCtx = fireworkCanvas.getContext("2d");

const steps = [
  { key: "start", label: "Start" },
  { key: "lights", label: "Play the song" },
  { key: "music", label: "Decorate" },
  { key: "decor", label: "Release balloons" },
  { key: "balloons", label: "Bring the cake" },
  { key: "cake", label: "Light the candle" },
  { key: "candle", label: "Show the pictures" },
  { key: "photos", label: "Open the wish" },
  { key: "wish", label: "Read the note" },
  { key: "note", label: "Again?" }
];

let currentStep = 0;
let confetti = [];
let fireworks = [];
let lastFrame = performance.now();

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  [confettiCanvas, fireworkCanvas].forEach((canvas) => {
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
  });
  confettiCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  fireworkCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function setStep(index) {
  currentStep = Math.max(0, Math.min(index, steps.length - 1));
  const step = steps[currentStep];
  body.dataset.step = step.key;
  actionButton.textContent = step.label;
  actionButton.style.display = step.key === "note" ? "none" : "inline-block";
  const activeProgress = currentStep === 0 ? 0 : currentStep - 1;
  progressDots.forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === Math.min(activeProgress, progressDots.length - 1));
  });

  if (step.key === "music") {
    song.play().catch(() => {});
    burstConfetti(80);
  }

  if (step.key === "decor" || step.key === "balloons") {
    burstConfetti(70);
  }

  if (step.key === "candle") {
    launchFireworks(4);
  }

  if (step.key === "photos") {
    burstConfetti(90);
  }

  if (step.key === "wish") {
    burstConfetti(150);
    setTimeout(() => launchFireworks(7), 2600);
  }

  if (step.key === "note") {
    burstConfetti(130);
    launchFireworks(5);
  }
}

function burstConfetti(amount) {
  const colors = ["#e94f7d", "#ff7a59", "#46c7a9", "#2f80ed", "#f4bd35", "#7b61ff"];
  for (let i = 0; i < amount; i += 1) {
    confetti.push({
      x: window.innerWidth / 2 + (Math.random() - .5) * 180,
      y: window.innerHeight * .25 + (Math.random() - .5) * 60,
      vx: (Math.random() - .5) * 9,
      vy: Math.random() * -8 - 3,
      size: Math.random() * 8 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - .5) * .3,
      life: 240
    });
  }
}

function launchFireworks(amount) {
  const colors = ["#e94f7d", "#ff7a59", "#46c7a9", "#2f80ed", "#f4bd35"];
  for (let i = 0; i < amount; i += 1) {
    const cx = window.innerWidth * (.18 + Math.random() * .64);
    const cy = window.innerHeight * (.16 + Math.random() * .34);
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let p = 0; p < 34; p += 1) {
      const angle = (Math.PI * 2 * p) / 34;
      const speed = 1.5 + Math.random() * 4.5;
      fireworks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        life: 72,
        size: Math.random() * 3 + 1.5
      });
    }
  }
}

function drawConfetti(delta) {
  confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  confetti = confetti.filter((piece) => piece.life > 0 && piece.y < window.innerHeight + 40);
  confetti.forEach((piece) => {
    piece.life -= delta;
    piece.vy += .12 * delta;
    piece.x += piece.vx * delta;
    piece.y += piece.vy * delta;
    piece.rotation += piece.spin * delta;

    confettiCtx.save();
    confettiCtx.translate(piece.x, piece.y);
    confettiCtx.rotate(piece.rotation);
    confettiCtx.fillStyle = piece.color;
    confettiCtx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * .58);
    confettiCtx.restore();
  });
}

function drawFireworks(delta) {
  fireworkCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  fireworks = fireworks.filter((spark) => spark.life > 0);
  fireworks.forEach((spark) => {
    spark.life -= delta;
    spark.vy += .035 * delta;
    spark.x += spark.vx * delta;
    spark.y += spark.vy * delta;

    fireworkCtx.globalAlpha = Math.max(spark.life / 72, 0);
    fireworkCtx.fillStyle = spark.color;
    fireworkCtx.beginPath();
    fireworkCtx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
    fireworkCtx.fill();
    fireworkCtx.globalAlpha = 1;
  });
}

function animate(now) {
  const delta = Math.min((now - lastFrame) / 16.67, 2.5);
  lastFrame = now;
  drawConfetti(delta);
  drawFireworks(delta);
  requestAnimationFrame(animate);
}

actionButton.addEventListener("click", () => {
  setStep(currentStep + 1);
});

replayButton.addEventListener("click", () => {
  song.pause();
  song.currentTime = 0;
  confetti = [];
  fireworks = [];
  setStep(0);
});

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
setStep(0);
requestAnimationFrame(animate);
