const appShell = document.querySelector("#appShell");
const conversation = document.querySelector("#conversation");
const form = document.querySelector("#chatForm");
const promptInput = document.querySelector("#promptInput");
const clearButton = document.querySelector("#clearButton");
const modeButtons = document.querySelectorAll("[data-mode]");
const quickPromptButtons = document.querySelectorAll("[data-prompt]");
const dyslexiaToggle = document.querySelector("#dyslexiaToggle");
const focusToggle = document.querySelector("#focusToggle");
const contrastToggle = document.querySelector("#contrastToggle");
const thinkingToggle = document.querySelector("#thinkingToggle");
const spacingRange = document.querySelector("#spacingRange");

let responseMode = "flowing";

const toneMap = [
  { label: "Calm", className: "calm", keywords: ["overwhelmed", "anxious", "stuck", "tired"] },
  { label: "Practical", className: "practical", keywords: ["plan", "schedule", "organize", "todo", "task"] },
  { label: "Warm", className: "warm", keywords: ["feel", "friend", "hard", "sad", "support"] },
  { label: "Direct", className: "direct", keywords: ["email", "write", "summarize", "explain", "decision"] }
];

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function pickTone(prompt) {
  const text = prompt.toLowerCase();
  return toneMap.find((tone) => tone.keywords.some((keyword) => text.includes(keyword))) || toneMap[0];
}

function makeResponse(prompt) {
  const cleanPrompt = prompt.trim();
  const shortPrompt = cleanPrompt.length > 92 ? `${cleanPrompt.slice(0, 89)}...` : cleanPrompt;
  const tone = pickTone(cleanPrompt);
  const actionWord = cleanPrompt.includes("?") ? "answer" : "response";

  return {
    tone,
    tldr: `Start with the smallest useful next step for "${shortPrompt}", then expand only if your brain has room.`,
    thinking: [
      "Name the core request.",
      "Separate must-do from nice-to-have.",
      "Offer a low-friction first move before details."
    ],
    chunks: [
      {
        title: "First Tiny Step",
        text: `For this ${actionWord}, begin by writing one sentence that captures what you need: "${shortPrompt}". That gives your attention somewhere clear to land.`,
        bullets: [
          "Write one rough sentence.",
          "Do not make it polished yet.",
          "Use it as the anchor for the next step."
        ]
      },
      {
        title: "Simple Structure",
        text: "Break the work into three small bins: what is known, what is confusing, and what needs a decision. This keeps the task from becoming one giant foggy blob.",
        bullets: [
          "Known: facts you already have.",
          "Confusing: anything that needs clarification.",
          "Decision: the next choice to make."
        ]
      },
      {
        title: "Gentle Script",
        text: `Try: "I am working on ${shortPrompt.toLowerCase()}. The next useful thing is one small action, not the whole perfect version."`,
        bullets: [
          "Use the script as-is if starting feels hard.",
          "Replace words only when you have energy.",
          "Stop after one small action if that is enough."
        ]
      }
    ]
  };
}

function renderUserMessage(prompt) {
  const article = document.createElement("article");
  article.className = "message user-message";
  article.innerHTML = `<p>${escapeHtml(prompt)}</p>`;
  conversation.append(article);
}

function renderAssistantMessage(response) {
  const article = document.createElement("article");
  article.className = "message assistant-message";

  const thinking = thinkingToggle.checked
    ? `<div class="thinking"><strong>Thinking</strong><span>${response.thinking.map(escapeHtml).join(" → ")}</span></div>`
    : "";

  article.innerHTML = `
    <div class="message-meta">
      <span class="tone ${response.tone.className}"></span>
      <span>${response.tone.label} · chunked reply</span>
    </div>
    <div class="tldr">
      <strong>TL;DR</strong>
      <span>${escapeHtml(response.tldr)}</span>
    </div>
    ${thinking}
    <div class="chunks">
      ${response.chunks
        .map(
          (chunk) => `
            <section class="chunk">
              <h3>${escapeHtml(chunk.title)}</h3>
              <p>${escapeHtml(chunk.text)}</p>
              <ul>
                ${chunk.bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
              </ul>
            </section>
          `
        )
        .join("")}
    </div>
  `;

  conversation.append(article);
  article.scrollIntoView({ behavior: "smooth", block: "end" });
}

function updateMode(nextMode) {
  responseMode = nextMode;
  appShell.classList.toggle("mode-flowing", responseMode === "flowing");
  appShell.classList.toggle("mode-bullets", responseMode === "bullets");
  modeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === responseMode);
  });
}

function updateComfortClasses() {
  appShell.classList.toggle("dyslexia", dyslexiaToggle.checked);
  appShell.classList.toggle("focus", focusToggle.checked);
  appShell.classList.toggle("high-contrast", contrastToggle.checked);
  appShell.classList.remove("spacing-0", "spacing-1", "spacing-2");
  appShell.classList.add(`spacing-${spacingRange.value}`);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const prompt = promptInput.value.trim();
  if (!prompt) return;

  renderUserMessage(prompt);
  promptInput.value = "";
  setTimeout(() => renderAssistantMessage(makeResponse(prompt)), thinkingToggle.checked ? 520 : 180);
});

clearButton.addEventListener("click", () => {
  conversation.querySelectorAll(".message:not(:first-child)").forEach((message) => message.remove());
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => updateMode(button.dataset.mode));
});

quickPromptButtons.forEach((button) => {
  button.addEventListener("click", () => {
    promptInput.value = `${button.dataset.prompt}${promptInput.value}`.trimStart();
    promptInput.focus();
  });
});

[dyslexiaToggle, focusToggle, contrastToggle, spacingRange].forEach((control) => {
  control.addEventListener("input", updateComfortClasses);
});

updateMode(responseMode);
updateComfortClasses();
