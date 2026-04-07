"use strict";

const ANSWER_OPTIONS = [
  { value: 0, label: "Not true" },
  { value: 1, label: "Somewhat true" },
  { value: 2, label: "Certainly true" },
];

const IMPACT_OPTIONS = [
  { value: 0, label: "Not at all" },
  { value: 0, label: "Only a little" },
  { value: 1, label: "A medium amount" },
  { value: 2, label: "A great deal" },
];

const OVERALL_DIFFICULTY_OPTIONS = [
  { value: "no", label: "No" },
  { value: "minor", label: "Yes, minor difficulties" },
  { value: "definite", label: "Yes, definite difficulties" },
  { value: "severe", label: "Yes, severe difficulties" },
];

const SCALE_DETAILS = {
  emotional: {
    label: "Emotional problems",
    shortLabel: "Emotional",
    range: "0-10",
    difficultyName: "emotional symptoms",
    focus:
      "worries, fears, unhappiness, clinginess in new situations, and physical complaints such as headaches or stomach-aches",
  },
  conduct: {
    label: "Conduct problems",
    shortLabel: "Conduct",
    range: "0-10",
    difficultyName: "conduct difficulties",
    focus:
      "temper, obedience, fighting or bullying, lying or cheating, and taking things that do not belong to them",
  },
  hyperactivity: {
    label: "Hyperactivity / inattention",
    shortLabel: "Hyperactivity",
    range: "0-10",
    difficultyName: "hyperactivity and attention difficulties",
    focus:
      "restlessness, fidgeting, distractibility, impulsivity, and seeing tasks through to the end",
  },
  peer: {
    label: "Peer relationship problems",
    shortLabel: "Peer",
    range: "0-10",
    difficultyName: "peer relationship difficulties",
    focus:
      "solitary play, friendships, being liked by other children, being picked on or bullied, and getting on better with adults",
  },
  prosocial: {
    label: "Prosocial behaviour",
    shortLabel: "Prosocial",
    range: "0-10",
    difficultyName: "prosocial strengths",
    focus:
      "consideration for other people, sharing, helping, kindness to younger children, and volunteering to help others",
  },
};

const QUESTIONNAIRE_ITEMS = [
  {
    id: 1,
    scale: "prosocial",
    text: "Considerate of other people's feelings",
  },
  {
    id: 2,
    scale: "hyperactivity",
    text: "Restless, overactive, cannot stay still for long",
  },
  {
    id: 3,
    scale: "emotional",
    text: "Often complains of headaches, stomach-aches or sickness",
  },
  {
    id: 4,
    scale: "prosocial",
    text: "Shares readily with other children, for example treats, toys or pencils",
  },
  {
    id: 5,
    scale: "conduct",
    text: "Often loses temper",
  },
  {
    id: 6,
    scale: "peer",
    text: "Rather solitary, tends to play alone",
  },
  {
    id: 7,
    scale: "conduct",
    reverseScored: true,
    text: "Generally obedient, usually does what adults request",
  },
  {
    id: 8,
    scale: "emotional",
    text: "Many worries, often seems worried",
  },
  {
    id: 9,
    scale: "prosocial",
    text: "Helpful if someone is hurt, upset or feeling ill",
  },
  {
    id: 10,
    scale: "hyperactivity",
    text: "Constantly fidgeting or squirming",
  },
  {
    id: 11,
    scale: "peer",
    reverseScored: true,
    text: "Has at least one good friend",
  },
  {
    id: 12,
    scale: "conduct",
    text: "Often fights with other children or bullies them",
  },
  {
    id: 13,
    scale: "emotional",
    text: "Often unhappy, down-hearted or tearful",
  },
  {
    id: 14,
    scale: "peer",
    reverseScored: true,
    text: "Generally liked by other children",
  },
  {
    id: 15,
    scale: "hyperactivity",
    text: "Easily distracted, concentration wanders",
  },
  {
    id: 16,
    scale: "emotional",
    text: "Nervous or clingy in new situations, easily loses confidence",
  },
  {
    id: 17,
    scale: "prosocial",
    text: "Kind to younger children",
  },
  {
    id: 18,
    scale: "conduct",
    text: "Often lies or cheats",
  },
  {
    id: 19,
    scale: "peer",
    text: "Picked on or bullied by other children",
  },
  {
    id: 20,
    scale: "prosocial",
    text: "Often volunteers to help others, for example parents, teachers or other children",
  },
  {
    id: 21,
    scale: "hyperactivity",
    reverseScored: true,
    text: "Thinks things out before acting",
  },
  {
    id: 22,
    scale: "conduct",
    text: "Steals from home, school or elsewhere",
  },
  {
    id: 23,
    scale: "peer",
    text: "Gets on better with adults than with other children",
  },
  {
    id: 24,
    scale: "emotional",
    text: "Many fears, easily scared",
  },
  {
    id: 25,
    scale: "hyperactivity",
    reverseScored: true,
    text: "Sees tasks through to the end, good attention span",
  },
];

const IMPACT_QUESTIONS = [
  {
    id: "distress",
    text: "Do the difficulties upset or distress your child?",
  },
  {
    id: "home",
    text: "Do the difficulties interfere with home life?",
  },
  {
    id: "friendships",
    text: "Do the difficulties interfere with friendships?",
  },
  {
    id: "learning",
    text: "Do the difficulties interfere with classroom learning?",
  },
  {
    id: "leisure",
    text: "Do the difficulties interfere with leisure activities?",
  },
];

const BAND_SEVERITY = {
  "close-to-average": 0,
  "slightly-raised": 1,
  high: 2,
  "very-high": 3,
  "slightly-lowered": 1,
  low: 2,
  "very-low": 3,
};

const PARENT_CUTPOINTS = {
  totalDifficulties: [
    { min: 0, max: 13, key: "close-to-average", label: "Close to average" },
    { min: 14, max: 16, key: "slightly-raised", label: "Slightly raised" },
    { min: 17, max: 19, key: "high", label: "High" },
    { min: 20, max: 40, key: "very-high", label: "Very high" },
  ],
  emotional: [
    { min: 0, max: 3, key: "close-to-average", label: "Close to average" },
    { min: 4, max: 4, key: "slightly-raised", label: "Slightly raised" },
    { min: 5, max: 6, key: "high", label: "High" },
    { min: 7, max: 10, key: "very-high", label: "Very high" },
  ],
  conduct: [
    { min: 0, max: 2, key: "close-to-average", label: "Close to average" },
    { min: 3, max: 3, key: "slightly-raised", label: "Slightly raised" },
    { min: 4, max: 5, key: "high", label: "High" },
    { min: 6, max: 10, key: "very-high", label: "Very high" },
  ],
  hyperactivity: [
    { min: 0, max: 5, key: "close-to-average", label: "Close to average" },
    { min: 6, max: 7, key: "slightly-raised", label: "Slightly raised" },
    { min: 8, max: 8, key: "high", label: "High" },
    { min: 9, max: 10, key: "very-high", label: "Very high" },
  ],
  peer: [
    { min: 0, max: 2, key: "close-to-average", label: "Close to average" },
    { min: 3, max: 3, key: "slightly-raised", label: "Slightly raised" },
    { min: 4, max: 4, key: "high", label: "High" },
    { min: 5, max: 10, key: "very-high", label: "Very high" },
  ],
  prosocial: [
    { min: 8, max: 10, key: "close-to-average", label: "Close to average" },
    { min: 7, max: 7, key: "slightly-lowered", label: "Slightly lowered" },
    { min: 6, max: 6, key: "low", label: "Low" },
    { min: 0, max: 5, key: "very-low", label: "Very low" },
  ],
  impact: [
    { min: 0, max: 0, key: "close-to-average", label: "Close to average" },
    { min: 1, max: 1, key: "slightly-raised", label: "Slightly raised" },
    { min: 2, max: 2, key: "high", label: "High" },
    { min: 3, max: 10, key: "very-high", label: "Very high" },
  ],
};

const SCALE_ORDER = ["emotional", "conduct", "hyperactivity", "peer", "prosocial"];

function normaliseAnswer(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const numericValue = Number(value);

  if (!Number.isInteger(numericValue) || numericValue < 0 || numericValue > 2) {
    return null;
  }

  return numericValue;
}

function scoreItem(item, rawValue) {
  const answer = normaliseAnswer(rawValue);

  if (answer === null) {
    return null;
  }

  return item.reverseScored ? 2 - answer : answer;
}

function scoreScale(scale, answers) {
  const items = QUESTIONNAIRE_ITEMS.filter((item) => item.scale === scale);
  const completedScores = [];

  for (const item of items) {
    const score = scoreItem(item, answers[item.id]);

    if (score !== null) {
      completedScores.push(score);
    }
  }

  if (completedScores.length < 3) {
    return {
      score: null,
      completed: completedScores.length,
      possible: items.length,
      prorated: false,
    };
  }

  const rawScore = completedScores.reduce((sum, score) => sum + score, 0);
  const prorated = completedScores.length < items.length;
  const score = prorated
    ? Math.round((rawScore * items.length) / completedScores.length)
    : rawScore;

  return {
    score,
    completed: completedScores.length,
    possible: items.length,
    prorated,
  };
}

function classifyScore(score, scale) {
  if (score === null || score === undefined) {
    return {
      key: "missing",
      label: "Missing",
      severity: -1,
    };
  }

  const bands = PARENT_CUTPOINTS[scale];

  if (!bands) {
    throw new Error(`Unknown SDQ scale: ${scale}`);
  }

  const band = bands.find((candidate) => score >= candidate.min && score <= candidate.max);

  if (!band) {
    return {
      key: "out-of-range",
      label: "Out of range",
      severity: -1,
    };
  }

  return {
    ...band,
    severity: BAND_SEVERITY[band.key] ?? 0,
  };
}

function scoreImpact(impact = {}) {
  if (impact.overallDifficulty === "no" || !impact.overallDifficulty) {
    return {
      score: 0,
      completed: 0,
      possible: IMPACT_QUESTIONS.length,
      skippedBecauseNoDifficulty: true,
    };
  }

  let score = 0;
  let completed = 0;

  for (const question of IMPACT_QUESTIONS) {
    const value = normaliseAnswer(impact[question.id]);

    if (value !== null) {
      score += value;
      completed += 1;
    }
  }

  return {
    score,
    completed,
    possible: IMPACT_QUESTIONS.length,
    skippedBecauseNoDifficulty: false,
  };
}

function getBandPhrase(band) {
  if (band.key === "close-to-average") {
    return "close to average";
  }

  if (band.key === "slightly-raised") {
    return "slightly raised";
  }

  if (band.key === "slightly-lowered") {
    return "slightly lowered";
  }

  return band.label.toLowerCase();
}

function buildExplanation(scores) {
  const totalBand = scores.bands.totalDifficulties;
  const prosocialBand = scores.bands.prosocial;
  const raisedScales = SCALE_ORDER.filter((scale) => scale !== "prosocial")
    .map((scale) => ({
      key: scale,
      detail: SCALE_DETAILS[scale],
      score: scores.scales[scale].score,
      band: scores.bands[scale],
    }))
    .filter((scale) => scale.band.severity > 0)
    .sort((a, b) => b.band.severity - a.band.severity || b.score - a.score);

  const paragraphs = [];

  if (totalBand.key === "missing") {
    paragraphs.push(
      "The total difficulties score could not be calculated because one or more difficulty subscales had fewer than 3 completed items."
    );
  } else if (totalBand.key === "close-to-average") {
    paragraphs.push(
      `The total difficulties score is ${scores.totalDifficulties}/40, which falls in the ${getBandPhrase(totalBand)} range for a parent-completed SDQ. This pattern does not point to a raised overall level of difficulties on this screening questionnaire.`
    );
  } else if (totalBand.key === "slightly-raised") {
    paragraphs.push(
      `The total difficulties score is ${scores.totalDifficulties}/40, which falls in the ${getBandPhrase(totalBand)} range. This suggests some additional difficulties compared with many children of a similar age, and the subscale pattern below can help identify where support may be most useful.`
    );
  } else {
    paragraphs.push(
      `The total difficulties score is ${scores.totalDifficulties}/40, which falls in the ${getBandPhrase(totalBand)} range. This suggests a raised level of difficulties on this screening questionnaire, so it would be sensible to consider the result alongside observations from home, school and any relevant professionals.`
    );
  }

  if (raisedScales.length === 0) {
    paragraphs.push(
      "None of the four difficulty subscales are above the close-to-average band. If there are still concerns, the individual answers and the child's day-to-day context are still important."
    );
  } else {
    const scaleText = raisedScales
      .map(
        ({ detail, score, band }) =>
          `${detail.shortLabel.toLowerCase()} (${score}/10, ${getBandPhrase(band)})`
      )
      .join(", ");
    const focusText = raisedScales
      .slice(0, 2)
      .map(({ detail }) => detail.focus)
      .join("; ");

    paragraphs.push(
      `The areas most worth noticing are ${scaleText}. In practical terms, this points you to look more closely at ${focusText}.`
    );
  }

  if (prosocialBand.key === "missing") {
    paragraphs.push(
      "The prosocial score could not be calculated because fewer than 3 prosocial items were completed."
    );
  } else if (prosocialBand.key === "close-to-average") {
    paragraphs.push(
      `The prosocial score is ${scores.scales.prosocial.score}/10, in the ${getBandPhrase(prosocialBand)} range. This is a useful strength area, covering consideration, sharing, kindness and helping behaviour.`
    );
  } else {
    paragraphs.push(
      `The prosocial score is ${scores.scales.prosocial.score}/10, in the ${getBandPhrase(prosocialBand)} range. This suggests that everyday helping, sharing, kindness and consideration may be a helpful focus for encouragement and support.`
    );
  }

  if (scores.impact.skippedBecauseNoDifficulty) {
    paragraphs.push(
      "The overall impact question was answered as no difficulties, so the impact score is automatically treated as 0."
    );
  } else if (scores.bands.impact.severity === 0) {
    paragraphs.push(
      `The impact score is ${scores.impact.score}/10, in the ${getBandPhrase(scores.bands.impact)} range, suggesting little reported distress or day-to-day interference from the difficulties.`
    );
  } else {
    paragraphs.push(
      `The impact score is ${scores.impact.score}/10, in the ${getBandPhrase(scores.bands.impact)} range, suggesting that the reported difficulties may be causing distress or interference in everyday settings.`
    );
  }

  paragraphs.push(
    "The SDQ is a brief screening questionnaire, not a diagnosis. Use it as one part of a wider conversation, especially if there are safety concerns, marked distress, or difficulties across more than one setting."
  );

  return paragraphs;
}

function scoreSdq({ answers = {}, impact = {} } = {}) {
  const scales = {};
  const bands = {};
  const warnings = [];

  for (const scale of SCALE_ORDER) {
    scales[scale] = scoreScale(scale, answers);
    bands[scale] = classifyScore(scales[scale].score, scale);

    if (scales[scale].score === null) {
      warnings.push(
        `${SCALE_DETAILS[scale].label} could not be scored because fewer than 3 items were completed.`
      );
    } else if (scales[scale].prorated) {
      warnings.push(
        `${SCALE_DETAILS[scale].label} was pro-rated because ${scales[scale].completed} of ${scales[scale].possible} items were completed.`
      );
    }
  }

  const difficultyScaleKeys = ["emotional", "conduct", "hyperactivity", "peer"];
  const totalDifficulties = difficultyScaleKeys.every((scale) => scales[scale].score !== null)
    ? difficultyScaleKeys.reduce((sum, scale) => sum + scales[scale].score, 0)
    : null;
  const internalising = scales.emotional.score !== null && scales.peer.score !== null
    ? scales.emotional.score + scales.peer.score
    : null;
  const externalising = scales.conduct.score !== null && scales.hyperactivity.score !== null
    ? scales.conduct.score + scales.hyperactivity.score
    : null;
  const impactScore = scoreImpact(impact);

  bands.totalDifficulties = classifyScore(totalDifficulties, "totalDifficulties");
  bands.impact = classifyScore(impactScore.score, "impact");

  const result = {
    scales,
    totalDifficulties,
    internalising,
    externalising,
    impact: impactScore,
    bands,
    warnings,
  };

  return {
    ...result,
    explanation: buildExplanation(result),
  };
}

module.exports = {
  ANSWER_OPTIONS,
  IMPACT_OPTIONS,
  OVERALL_DIFFICULTY_OPTIONS,
  SCALE_DETAILS,
  SCALE_ORDER,
  QUESTIONNAIRE_ITEMS,
  IMPACT_QUESTIONS,
  PARENT_CUTPOINTS,
  classifyScore,
  scoreItem,
  scoreScale,
  scoreSdq,
};
