const email = document.querySelector("#email");
const form = document.querySelector("#analyser");
const result = document.querySelector("#result");
const submit = form.querySelector('[type="submit"]');
let pending = null;

function resetResult() {
  pending?.abort();
  pending = null;
  submit.disabled = false;
  result.hidden = true;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  resetResult();

  const operation = new AbortController();
  pending = operation;
  submit.disabled = true;
  result.hidden = false;
  delete result.dataset.level;
  result.textContent = "Analysing email…";

  try {
    const response = await fetch("/analyse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.value }),
      signal: operation.signal,
    });

    const data = await response.json();
    if (pending !== operation) return;

    if (!response.ok) {
      result.textContent = data.error || "Analysis is temporarily unavailable.";
      return;
    }

    const title = document.createElement("strong");
    const advice = document.createElement("p");
    title.textContent = data.title;
    advice.textContent = data.advice;
    result.dataset.level = data.level;
    result.replaceChildren(title, advice);
  } catch {
    if (pending === operation) {
      result.textContent = "Could not complete analysis. Please try again.";
    }
  } finally {
    if (pending === operation) {
      pending = null;
      submit.disabled = false;
    }
  }
});

document.querySelector("#clear").addEventListener("click", () => {
  email.value = "";
  resetResult();
  email.focus();
});

email.addEventListener("input", resetResult);

document.querySelector("#text-size").addEventListener("click", (event) => {
  const large = email.classList.toggle("large");
  event.currentTarget.setAttribute("aria-pressed", String(large));
});
