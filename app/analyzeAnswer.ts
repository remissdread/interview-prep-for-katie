export type AnswerFeedback = {
  score: number;
  bullets: string[];
};

const EVIDENCE_WORDS = [
  "result",
  "led to",
  "increased",
  "reduced",
  "delivered",
  "built",
  "shipped",
  "launched",
  "saved",
  "grew",
  "completed",
  "won",
  "budget",
  "timeline",
  "client",
  "square feet",
  "square foot",
];

const FILLER_WORDS = ["um", "uh", "like", "you know", "sort of", "kind of", "basically"];

const STRUCTURE_WORDS = [
  "situation",
  "task",
  "so i",
  "as a result",
  "because",
  "first",
  "then",
  "finally",
  "ultimately",
];

export function analyzeAnswer(text: string): AnswerFeedback {
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lower = trimmed.toLowerCase();

  let score = 5;
  const bullets: string[] = [];

  if (wordCount < 15) {
    bullets.push(
      "⚠️ Answer was quite short — aim to fully develop your point with a specific example."
    );
    score -= 2;
  } else if (wordCount > 220) {
    bullets.push(
      "⚠️ Answer ran long — tighten it so your key point doesn't get lost."
    );
    score -= 1;
  } else {
    bullets.push("✅ Good length — clear and complete without rambling.");
    score += 1;
  }

  const hasNumber = /\d/.test(trimmed) || trimmed.includes("%");
  const hasEvidenceWord = EVIDENCE_WORDS.some((w) => lower.includes(w));
  if (hasNumber || hasEvidenceWord) {
    bullets.push(
      "✅ Included concrete evidence — specifics make an answer memorable."
    );
    score += 2;
  } else {
    bullets.push(
      "⚠️ Needed more evidence — try adding a number, outcome, or specific project detail."
    );
    score -= 1;
  }

  const fillerCount = FILLER_WORDS.reduce((count, filler) => {
    const pattern = new RegExp(`\\b${filler.replace(" ", "\\s")}\\b`, "g");
    return count + (lower.match(pattern)?.length ?? 0);
  }, 0);
  if (fillerCount >= 3) {
    bullets.push(
      `⚠️ ${fillerCount} filler words (um, like...) — practice pausing instead of filling silence.`
    );
    score -= 1;
  } else {
    bullets.push("✅ Spoke cleanly — few or no filler words.");
  }

  const hasStructure = STRUCTURE_WORDS.some((w) => lower.includes(w));
  if (hasStructure) {
    bullets.push(
      "✅ Clear structure — easy to follow the story from setup to outcome."
    );
    score += 1;
  } else {
    bullets.push(
      "⚠️ Consider structuring with a clear beginning, action taken, and result."
    );
  }

  score = Math.max(1, Math.min(10, score));

  return { score, bullets };
}
