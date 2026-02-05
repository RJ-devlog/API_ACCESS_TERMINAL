// ===== Terminal UI =====
const output = document.getElementById("output");
const executeBtn = document.getElementById("executeBtn");

const targetAccountEl = document.getElementById("targetAccount");
const messageFromEl = document.getElementById("messageFrom");
const messageEl = document.getElementById("message");

function addLine(text, withCursor = false) {
  const div = document.createElement("div");
  div.className = "line";
  div.textContent = text;

  if (withCursor) {
    const cursor = document.createElement("span");
    cursor.className = "blink";
    cursor.textContent = "█";
    div.appendChild(cursor);
  }

  output.appendChild(div);
  output.scrollTop = output.scrollHeight;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function sendToN8n(payload) {
  const url = "https://jardz.app.n8n.cloud/webhook-test/58e9565b-5baa-48e3-954e-6b5cef652396";

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  return { status: res.status, body: text };
}

async function runSequence() {
  const target = targetAccountEl.value.trim();
  const from = messageFromEl.value.trim();
  const msg = messageEl.value.trim();

  output.innerHTML = "";

  addLine("Initializing secure channel...");
  await sleep(300);
  addLine("Handshake: OK");
  await sleep(200);

  addLine(`Target Account: ${target || "N/A"}`);
  await sleep(150);
  addLine(`Message From: ${from || "Anonymous"}`);
  await sleep(150);

  addLine("Packaging message...");
  await sleep(250);

  if (!target || !msg) {
    addLine("ERROR: Missing required fields.");
    addLine("Required: Target Account + Message", true);
    return;
  }

  // ✅ Send to n8n
  const payload = {
    targetAccount: target,
    messageFrom: from,
    message: msg,
    time: new Date().toISOString(),
  };

  addLine("Sending to n8n...");
  try {
    const result = await sendToN8n(payload);
    addLine("n8n replied: " + result.status);

    // Show response body nicely
    addLine(result.body || "(empty response)", true);
  } catch (err) {
    addLine("ERROR: Failed to reach n8n.");
    addLine(String(err), true);
  }
}

executeBtn.addEventListener("click", runSequence);

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") runSequence();
});

// initial boot text
addLine("System idle. Enter details to execute.", true);

// ===== Matrix Rain Background =====
const canvas = document.getElementById("matrix");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth * devicePixelRatio;
  canvas.height = window.innerHeight * devicePixelRatio;
  canvas.style.width = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const letters = "01ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&*+";
const fontSize = 16;

let columns = Math.floor(window.innerWidth / fontSize);
let drops = Array(columns).fill(1);

function resetDropsIfNeeded() {
  const newColumns = Math.floor(window.innerWidth / fontSize);
  if (newColumns !== columns) {
    columns = newColumns;
    drops = Array(columns).fill(1);
  }
}

function drawMatrix() {
  resetDropsIfNeeded();

  ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

  ctx.font = `${fontSize}px monospace`;
  ctx.fillStyle = "rgba(25, 255, 74, 0.65)";

  for (let i = 0; i < drops.length; i++) {
    const text = letters[Math.floor(Math.random() * letters.length)];
    const x = i * fontSize;
    const y = drops[i] * fontSize;

    ctx.fillText(text, x, y);

    if (y > window.innerHeight && Math.random() > 0.975) drops[i] = 0;
    drops[i]++;
  }

  requestAnimationFrame(drawMatrix);
}
drawMatrix();
