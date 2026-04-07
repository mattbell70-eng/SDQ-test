"use strict";

const form = document.querySelector("#sdq-form");
const questionContainer = document.querySelector("#questions");
const progress = document.querySelector("#progress");
const formError = document.querySelector("#form-error");
const resultsPanel = document.querySelector("#results");
const overallDifficultyOptions = document.querySelector("#overall-difficulty-options");
const impactFollowups = document.querySelector("#impact-followups");
const impactQuestions = document.querySelector("#impact-questions");
const tableBody = document.querySelector("#score-table-body");
const explanation = document.querySelector("#explanation");
const warnings = document.querySelector("#warnings");
const resetButton = document.querySelector("#reset-button");
const printButton = document.querySelector("#print-button");
const chart = document.querySelector("#score-chart");
const chartContext = chart.getContext("2d");

let questionnaire = null;
let latestScore = null;

function makeRadio(name, option, checked = false) {
  const id = `${name}-${String(option.value).replace(/[^a-z0-9_-]/gi, "-")}-${Math.random()
    .toString(16)
    .slice(2)}`;
  const label = document.createElement("label");
  label.className = "radio-option";
  label.setAttribute("for", id);

  const input = document.createElement("input");
  input.type = "radio";
  input.id = id;
  input.name = name;
  input.value = option.value;
  input.checked = checked;
  input.defaultChecked = checked;

  const span = document.createElement("span");
  span.textContent = option.label;

  label.append(input, span);
  return label;
}

function renderQuestions() {
  questionContainer.innerHTML = "";

  for (const item of questionnaire.items) {
    const card = document.createElement("fieldset");
    card.className = "question-card";

    const legend = document.createElement("legend");
    legend.className = "question-title";

    const number = document.createElement("span");
    number.className = "question-number";
    number.textContent = item.id;

    const text = document.createElement("span");
    text.className = "question-text";
    text.textContent = item.text;

    legend.append(number, text);

    const radios = document.createElement("div");
    radios.className = "radio-grid";

    for (const option of questionnaire.answerOptions) {
      radios.append(makeRadio(`item-${item.id}`, option));
    }

    card.append(legend, radios);
    questionContainer.append(card);
  }
}

function renderImpact() {
  overallDifficultyOptions.innerHTML = "";
  impactQuestions.innerHTML = "";

  questionnaire.overallDifficultyOptions.forEach((option, index) => {
    overallDifficultyOptions.append(makeRadio("overallDifficulty", option, index === 0));
  });

  for (const question of questionnaire.impactQuestions) {
    const row = document.createElement("fieldset");
    row.className = "impact-row";

    const legend = document.createElement("legend");
    const text = document.createElement("p");
    text.textContent = question.text;
    legend.append(text);

    const radios = document.createElement("div");
    radios.className = "radio-grid";

    for (const option of questionnaire.impactOptions) {
      radios.append(makeRadio(`impact-${question.id}`, option));
    }

    row.append(legend, radios);
    impactQuestions.append(row);
  }

  updateImpactVisibility();
}

function updateImpactVisibility() {
  const value = new FormData(form).get("overallDifficulty");
  const shouldShow = value && value !== "no";
  impactFollowups.hidden = !shouldShow;

  impactQuestions.querySelectorAll("input").forEach((input) => {
    input.required = shouldShow;
    if (!shouldShow) {
      input.checked = false;
    }
  });
}

function countAnswered() {
  const data = new FormData(form);
  return questionnaire.items.filter((item) => data.has(`item-${item.id}`)).length;
}

function updateProgress() {
  const answered = countAnswered();
  progress.textContent = `${answered} of ${questionnaire.items.length} answered`;
}

function collectAnswers() {
  const data = new FormData(form);
  const answers = {};
  const missing = [];

  for (const item of questionnaire.items) {
    const value = data.get(`item-${item.id}`);

    if (value === null) {
      missing.push(item.id);
    } else {
      answers[item.id] = Number(value);
    }
  }

  const overallDifficulty = data.get("overallDifficulty") || "no";
  const impact = { overallDifficulty };

  if (overallDifficulty !== "no") {
    for (const question of questionnaire.impactQuestions) {
      const value = data.get(`impact-${question.id}`);

      if (value === null) {
        missing.push(`impact-${question.id}`);
      } else {
        impact[question.id] = Number(value);
      }
    }
  }

  return { answers, impact, missing };
}

function setSummary(score) {
  document.querySelector("#total-score").textContent =
    score.totalDifficulties === null ? "-" : `${score.totalDifficulties}/40`;
  document.querySelector("#total-band").textContent = score.bands.totalDifficulties.label;
  document.querySelector("#internalising-score").textContent =
    score.internalising === null ? "-" : `${score.internalising}/20`;
  document.querySelector("#externalising-score").textContent =
    score.externalising === null ? "-" : `${score.externalising}/20`;
  document.querySelector("#impact-score").textContent = `${score.impact.score}/10`;
  document.querySelector("#impact-band").textContent = score.bands.impact.label;
}

function makeBandCell(band) {
  const pill = document.createElement("span");
  pill.className = "band-pill";
  pill.dataset.band = band.key;
  pill.textContent = band.label;
  return pill;
}

function setTable(score) {
  tableBody.innerHTML = "";

  for (const scale of questionnaire.scaleOrder || ["emotional", "conduct", "hyperactivity", "peer", "prosocial"]) {
    const row = document.createElement("tr");
    const label = document.createElement("td");
    const value = document.createElement("td");
    const band = document.createElement("td");

    label.textContent = questionnaire.scaleDetails[scale].label;
    value.textContent = score.scales[scale].score === null ? "-" : `${score.scales[scale].score}/10`;
    band.append(makeBandCell(score.bands[scale]));

    row.append(label, value, band);
    tableBody.append(row);
  }
}

function setExplanation(score) {
  explanation.innerHTML = "";
  warnings.innerHTML = "";

  for (const paragraph of score.explanation) {
    const p = document.createElement("p");
    p.textContent = paragraph;
    explanation.append(p);
  }

  for (const warning of score.warnings) {
    const li = document.createElement("li");
    li.textContent = warning;
    warnings.append(li);
  }
}

function getBandColour(bandKey) {
  switch (bandKey) {
    case "slightly-raised":
    case "slightly-lowered":
      return "#c06f00";
    case "high":
    case "low":
      return "#d55205";
    case "very-high":
    case "very-low":
      return "#b42318";
    default:
      return "#0c6f8f";
  }
}

function drawChart(score) {
  const rect = chart.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;
  const cssWidth = Math.max(rect.width, 680);
  const cssHeight = Math.max(cssWidth * 0.42, 360);

  chart.width = Math.round(cssWidth * pixelRatio);
  chart.height = Math.round(cssHeight * pixelRatio);
  chartContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  chart.style.height = `${cssHeight}px`;

  chartContext.clearRect(0, 0, cssWidth, cssHeight);

  const padding = { top: 28, right: 24, bottom: 78, left: 54 };
  const plotWidth = cssWidth - padding.left - padding.right;
  const plotHeight = cssHeight - padding.top - padding.bottom;
  const scales = ["emotional", "conduct", "hyperactivity", "peer", "prosocial"];
  const max = 10;

  chartContext.strokeStyle = "#cfd9e0";
  chartContext.lineWidth = 1;
  chartContext.fillStyle = "#5c6b76";
  chartContext.font = "700 13px Inter, system-ui, sans-serif";
  chartContext.textAlign = "right";
  chartContext.textBaseline = "middle";

  for (let tick = 0; tick <= max; tick += 2) {
    const y = padding.top + plotHeight - (tick / max) * plotHeight;
    chartContext.beginPath();
    chartContext.moveTo(padding.left, y);
    chartContext.lineTo(cssWidth - padding.right, y);
    chartContext.stroke();
    chartContext.fillText(String(tick), padding.left - 10, y);
  }

  const gap = 20;
  const barWidth = Math.min(92, (plotWidth - gap * (scales.length - 1)) / scales.length);
  const totalBarsWidth = barWidth * scales.length + gap * (scales.length - 1);
  const startX = padding.left + (plotWidth - totalBarsWidth) / 2;

  scales.forEach((scale, index) => {
    const value = score.scales[scale].score || 0;
    const band = score.bands[scale];
    const barHeight = (value / max) * plotHeight;
    const x = startX + index * (barWidth + gap);
    const y = padding.top + plotHeight - barHeight;

    chartContext.fillStyle = getBandColour(band.key);
    chartContext.fillRect(x, y, barWidth, barHeight);

    chartContext.fillStyle = "#17222b";
    chartContext.font = "850 15px Inter, system-ui, sans-serif";
    chartContext.textAlign = "center";
    chartContext.textBaseline = "bottom";
    chartContext.fillText(String(value), x + barWidth / 2, y - 8);

    chartContext.save();
    chartContext.translate(x + barWidth / 2, padding.top + plotHeight + 18);
    chartContext.rotate(-0.42);
    chartContext.font = "800 13px Inter, system-ui, sans-serif";
    chartContext.textAlign = "right";
    chartContext.textBaseline = "middle";
    chartContext.fillText(questionnaire.scaleDetails[scale].shortLabel, 0, 0);
    chartContext.restore();
  });

  chartContext.strokeStyle = "#17222b";
  chartContext.beginPath();
  chartContext.moveTo(padding.left, padding.top);
  chartContext.lineTo(padding.left, padding.top + plotHeight);
  chartContext.lineTo(cssWidth - padding.right, padding.top + plotHeight);
  chartContext.stroke();
}

function renderResults(score) {
  latestScore = score;
  setSummary(score);
  setTable(score);
  setExplanation(score);
  drawChart(score);
  resultsPanel.hidden = false;
  resultsPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function submitForm(event) {
  event.preventDefault();
  formError.textContent = "";

  const payload = collectAnswers();

  if (payload.missing.length > 0) {
    formError.textContent =
      "Please answer every SDQ item and any impact questions that are shown.";
    return;
  }

  const response = await fetch("/api/score", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      answers: payload.answers,
      impact: payload.impact,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Unable to score the SDQ." }));
    formError.textContent = error.error || "Unable to score the SDQ.";
    return;
  }

  renderResults(await response.json());
}

async function loadQuestionnaire() {
  const response = await fetch("/api/questionnaire");

  if (!response.ok) {
    throw new Error("Could not load the questionnaire.");
  }

  questionnaire = await response.json();
  questionnaire.scaleOrder = ["emotional", "conduct", "hyperactivity", "peer", "prosocial"];
  renderQuestions();
  renderImpact();
  updateProgress();
}

form.addEventListener("change", (event) => {
  if (event.target.name === "overallDifficulty") {
    updateImpactVisibility();
  }

  updateProgress();
});

form.addEventListener("submit", submitForm);

resetButton.addEventListener("click", () => {
  form.reset();
  updateImpactVisibility();
  updateProgress();
  formError.textContent = "";
  resultsPanel.hidden = true;
  latestScore = null;
});

printButton.addEventListener("click", () => window.print());

window.addEventListener("resize", () => {
  if (latestScore) {
    drawChart(latestScore);
  }
});

loadQuestionnaire().catch((error) => {
  formError.textContent = error.message;
});
