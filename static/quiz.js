const bank = JSON.parse(document.querySelector("#question-bank").textContent);
const quiz = document.querySelector("#quiz");
const quizTitle = document.querySelector("#quiz-title");
const question = document.querySelector("#question");
const feedback = document.querySelector("#feedback");
const choices = document.querySelector("#choices");
const next = document.querySelector("#next");
const scoreList = document.querySelector("#scores");
const storageKey = "phishing-awareness-best-v1";

let best = {};

try {
  best = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch {
  // Scores can still be kept for the current visit.
}

function showScores() {
  scoreList.replaceChildren();

  for (const [mode, questions] of Object.entries(bank)) {
    const item = document.createElement("li");
    const score = best[mode];
    item.textContent = Number.isInteger(score)
      ? `${mode} — ${score} / ${questions.length}`
      : `${mode} — Play a round to record a score`;
    scoreList.append(item);
  }
}

function play(mode, index = 0, score = 0) {
  const questions = bank[mode];
  quiz.hidden = false;
  quizTitle.textContent = mode;
  choices.replaceChildren();
  feedback.textContent = "";

  if (index === questions.length) {
    best[mode] = Math.max(best[mode] || 0, score);

    try {
      localStorage.setItem(storageKey, JSON.stringify(best));
    } catch {
      // Scores remain available until the page closes.
    }

    showScores();
    question.textContent = `Final score: ${score} / ${questions.length}`;
    next.textContent = "Play again";
    next.onclick = () => play(mode);
    next.hidden = false;
    quizTitle.focus();
    return;
  }

  const [prompt, answers, correctIndex, explanation] = questions[index];
  question.textContent = `Question ${index + 1} of ${questions.length} · ${prompt}`;
  next.hidden = true;

  answers.forEach((answer, answerIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = answer;

    button.addEventListener("click", () => {
      const correct = answerIndex === correctIndex;

      for (const option of choices.children) {
        option.disabled = true;
      }

      feedback.textContent = `${correct ? "Correct!" : "Try this next time."} ${explanation}`;
      next.textContent = index + 1 === questions.length ? "See score" : "Next question";
      next.onclick = () => play(mode, index + 1, score + Number(correct));
      next.hidden = false;
      next.focus();
    });

    choices.append(button);
  });

  quizTitle.focus();
}

document.querySelectorAll("[data-mode]").forEach((button) => {
  button.addEventListener("click", () => play(button.dataset.mode));
});

showScores();
