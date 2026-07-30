import { curriculumFor } from "./curriculum";
import type { Question } from "./types";
import { SUBJECTS, YEAR_GROUPS, type Subject, type YearGroup } from "./subjects";

const QUESTIONS_PER_SUBJECT = 1000;

function hash(n: number) {
  let x = n | 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = (x ^ (x >>> 16)) >>> 0;
  return x;
}

function yearForIndex(i: number): YearGroup {
  return YEAR_GROUPS[i % YEAR_GROUPS.length];
}

function pick<T>(arr: T[], seed: number): T {
  return arr[hash(seed) % arr.length];
}

function mathsQuestion(i: number, year: YearGroup): Omit<Question, "id" | "subject"> {
  const a = 2 + (hash(i) % (year <= 6 ? 12 : 40));
  const b = 2 + (hash(i + 7) % (year <= 6 ? 12 : 25));
  const op = pick(["+", "−", "×", "÷"] as const, i + year);

  if (op === "+") {
    const answer = String(a + b);
    return {
      yearGroup: year,
      prompt: `Calculate: ${a} + ${b} = ?`,
      answer,
      choices: [answer, String(a + b + 1), String(a + b - 1), String(a * b)].sort(),
      explanation: `Add the ones, then the tens (and higher places if needed). ${a} + ${b} = ${answer}. This matches National Curriculum number fluency for Year ${year}.`,
      topic: "Addition",
      isPastQuestion: i % 11 === 0,
    };
  }
  if (op === "−") {
    const x = Math.max(a, b) + (hash(i) % 5);
    const y = Math.min(a, b);
    const answer = String(x - y);
    return {
      yearGroup: year,
      prompt: `Calculate: ${x} − ${y} = ?`,
      answer,
      choices: [answer, String(x - y + 2), String(x + y), String(Math.abs(y - x))].sort(),
      explanation: `Subtraction finds the difference. ${x} − ${y} = ${answer}. Check by adding: ${answer} + ${y} should equal ${x}.`,
      topic: "Subtraction",
      isPastQuestion: i % 11 === 0,
    };
  }
  if (op === "×") {
    const m = 2 + (hash(i) % 12);
    const n = 2 + (hash(i + 3) % (year >= 7 ? 12 : 10));
    const answer = String(m * n);
    return {
      yearGroup: year,
      prompt: `Calculate: ${m} × ${n} = ?`,
      answer,
      choices: [answer, String(m * n + m), String(m + n), String(m * (n + 1))].sort(),
      explanation: `${m} × ${n} means ${n} groups of ${m} (or ${m} groups of ${n}). Product = ${answer}. Year ${year} NC expects secure times-table / multiplicative reasoning.`,
      topic: "Multiplication",
      isPastQuestion: i % 11 === 0,
    };
  }
  // division with exact quotient
  const q = 2 + (hash(i) % 12);
  const d = 2 + (hash(i + 5) % 10);
  const dividend = q * d;
  return {
    yearGroup: year,
    prompt: `Calculate: ${dividend} ÷ ${d} = ?`,
    answer: String(q),
    choices: [String(q), String(q + 1), String(d), String(dividend - d)].sort(),
    explanation: `Division asks how many groups of ${d} fit into ${dividend}. ${d} × ${q} = ${dividend}, so ${dividend} ÷ ${d} = ${q}.`,
    topic: "Division",
    isPastQuestion: i % 11 === 0,
  };
}

function englishQuestion(i: number, year: YearGroup): Omit<Question, "id" | "subject"> {
  const unit = curriculumFor("english", year);
  const topic = pick(unit.topics, i);
  const bank = [
    {
      prompt: `Which word is a noun?`,
      answer: "school",
      choices: ["quickly", "school", "blue", "run"],
      explanation: `A noun names a person, place or thing. "School" is a place/thing. Adverbs like "quickly" and verbs like "run" are not nouns.`,
    },
    {
      prompt: `Choose the correct past tense: Yesterday she ____ to the library.`,
      answer: "went",
      choices: ["go", "goes", "went", "going"],
      explanation: `"Went" is the irregular past tense of "go". NC grammar expects accurate verb tense for Year ${year}.`,
    },
    {
      prompt: `Which punctuation ends a question?`,
      answer: "?",
      choices: [".", "!", "?", ","],
      explanation: `Questions end with a question mark (?). Full stops end statements; exclamation marks show strong feeling.`,
    },
    {
      prompt: `Pick the synonym of "happy".`,
      answer: "joyful",
      choices: ["angry", "joyful", "tired", "lonely"],
      explanation: `Synonyms share similar meaning. "Joyful" means happy. Expanding vocabulary is a core English NC aim.`,
    },
    {
      prompt: `Which sentence uses a fronted adverbial correctly?`,
      answer: "After lunch, we played outside.",
      choices: [
        "We played after, lunch outside.",
        "After lunch, we played outside.",
        "Played we after lunch outside.",
        "Outside played after lunch we.",
      ],
      explanation: `A fronted adverbial comes at the start and is usually followed by a comma: "After lunch, …".`,
    },
    {
      prompt: `Identify the adjective in: "The ancient oak stood silently."`,
      answer: "ancient",
      choices: ["oak", "stood", "ancient", "silently"],
      explanation: `"Ancient" describes the oak (adjective). "Silently" is an adverb; "stood" is a verb; "oak" is a noun.`,
    },
  ];
  const base = pick(bank, i + year);
  return {
    yearGroup: year,
    prompt: `${base.prompt} (Topic: ${topic})`,
    answer: base.answer,
    choices: base.choices,
    explanation: `${base.explanation} Linked NC strand: ${unit.strand}.`,
    topic,
    isPastQuestion: i % 13 === 0,
  };
}

function scienceQuestion(i: number, year: YearGroup): Omit<Question, "id" | "subject"> {
  const unit = curriculumFor("science", year);
  const topic = pick(unit.topics, i);
  const bank: { prompt: string; answer: string; choices: string[]; explanation: string }[] = [
    {
      prompt: "Water freezes at what temperature (°C)?",
      answer: "0",
      choices: ["0", "10", "50", "100"],
      explanation: "At standard pressure, pure water freezes at 0°C and boils at 100°C (states of matter).",
    },
    {
      prompt: "Which organ pumps blood around the body?",
      answer: "heart",
      choices: ["lung", "heart", "stomach", "brain"],
      explanation: "The heart is a muscular organ that pumps blood through the circulatory system.",
    },
    {
      prompt: "Plants make food mainly by which process?",
      answer: "photosynthesis",
      choices: ["digestion", "photosynthesis", "respiration only", "evaporation"],
      explanation: "Photosynthesis uses light, water and carbon dioxide to make glucose and oxygen.",
    },
    {
      prompt: "Sound is produced by…",
      answer: "vibrations",
      choices: ["magnets", "vibrations", "static only", "gravity"],
      explanation: "Sound travels when objects vibrate, creating waves that move through a medium.",
    },
    {
      prompt: "In a simple series circuit, what must be closed for the bulb to light?",
      answer: "the switch",
      choices: ["the switch", "the table", "the wire colour", "the room door"],
      explanation: "A closed switch completes the circuit so current can flow to the bulb.",
    },
    {
      prompt: "The Earth orbits the…",
      answer: "Sun",
      choices: ["Moon", "Sun", "Mars", "North Star"],
      explanation: "Earth revolves around the Sun once a year; the Moon orbits Earth.",
    },
  ];
  const base = pick(bank, i * 3 + year);
  return {
    yearGroup: year,
    prompt: `${base.prompt} (NC focus: ${topic})`,
    answer: base.answer,
    choices: base.choices,
    explanation: `${base.explanation} Year ${year} science strand: ${unit.strand}.`,
    topic,
    isPastQuestion: i % 12 === 0,
  };
}

type LangPack = {
  pairs: { prompt: string; answer: string; explanation: string }[];
};

const LANG: Record<"french" | "yoruba" | "hausa" | "igbo", LangPack> = {
  french: {
    pairs: [
      { prompt: "Bonjour means?", answer: "hello", explanation: '"Bonjour" is the standard French greeting (hello / good day).' },
      { prompt: "Merci means?", answer: "thank you", explanation: '"Merci" means thank you — essential classroom courtesy.' },
      { prompt: "Chat means?", answer: "cat", explanation: '"Un chat" is a cat. Article + noun is common in French.' },
      { prompt: "Eau means?", answer: "water", explanation: '"L\'eau" means water.' },
      { prompt: "École means?", answer: "school", explanation: '"L\'école" means school.' },
      { prompt: "Oui means?", answer: "yes", explanation: '"Oui" = yes; "non" = no.' },
      { prompt: "Maison means?", answer: "house", explanation: '"La maison" means house / home.' },
      { prompt: "Je m'appelle means?", answer: "my name is", explanation: 'Used to introduce yourself: "Je m\'appelle…".' },
    ],
  },
  yoruba: {
    pairs: [
      { prompt: "Bawo ni means?", answer: "how are you", explanation: "A common Yoruba greeting asking how someone is." },
      { prompt: "E se means?", answer: "thank you", explanation: '"E se" / "o se" expresses thanks.' },
      { prompt: "Omi means?", answer: "water", explanation: '"Omi" means water.' },
      { prompt: "Ile means?", answer: "house", explanation: '"Ile" means house / home.' },
      { prompt: "E kaaro means?", answer: "good morning", explanation: "Morning greeting in Yoruba." },
      { prompt: "Ounje means?", answer: "food", explanation: '"Ounje" refers to food.' },
      { prompt: "Ore means?", answer: "friend", explanation: '"Ore" means friend.' },
      { prompt: "Beeni means?", answer: "yes", explanation: '"Beeni" means yes.' },
    ],
  },
  hausa: {
    pairs: [
      { prompt: "Sannu means?", answer: "hello", explanation: '"Sannu" is a common Hausa greeting.' },
      { prompt: "Na gode means?", answer: "thank you", explanation: '"Na gode" means thank you.' },
      { prompt: "Ruwa means?", answer: "water", explanation: '"Ruwa" means water.' },
      { prompt: "Gida means?", answer: "house", explanation: '"Gida" means house / home.' },
      { prompt: "Ina kwana means?", answer: "good morning", explanation: "A morning greeting in Hausa." },
      { prompt: "Abinci means?", answer: "food", explanation: '"Abinci" means food.' },
      { prompt: "Aboki means?", answer: "friend", explanation: '"Aboki" means friend.' },
      { prompt: "I means?", answer: "yes", explanation: '"I" means yes in Hausa.' },
    ],
  },
  igbo: {
    pairs: [
      { prompt: "Ndewo means?", answer: "hello", explanation: '"Ndewo" is a greeting in Igbo.' },
      { prompt: "Daalu means?", answer: "thank you", explanation: '"Daalu" means thank you.' },
      { prompt: "Mmiri means?", answer: "water", explanation: '"Mmiri" means water.' },
      { prompt: "Ulo means?", answer: "house", explanation: '"Ulo" means house / home.' },
      { prompt: "Ụtụtụ ọma means?", answer: "good morning", explanation: "Morning greeting in Igbo." },
      { prompt: "Nri means?", answer: "food", explanation: '"Nri" means food.' },
      { prompt: "Enyi means?", answer: "friend", explanation: '"Enyi" means friend.' },
      { prompt: "Ee means?", answer: "yes", explanation: '"Ee" means yes.' },
    ],
  },
};

function languageQuestion(
  subject: "french" | "yoruba" | "hausa" | "igbo",
  i: number,
  year: YearGroup,
): Omit<Question, "id" | "subject"> {
  const unit = curriculumFor(subject, year);
  const pack = LANG[subject];
  const pair = pick(pack.pairs, i + year * 17);
  const distractors = pack.pairs
    .filter((p) => p.answer !== pair.answer)
    .slice(0, 3)
    .map((p) => p.answer);
  while (distractors.length < 3) distractors.push("maybe");
  const topic = pick(unit.topics, i);
  return {
    yearGroup: year,
    prompt: `${pair.prompt} (Year ${year} · ${topic})`,
    answer: pair.answer,
    choices: [pair.answer, ...distractors].sort(),
    explanation: `${pair.explanation} Practises MFL NC skills (listen/read/respond). Strand: ${unit.strand}.`,
    topic,
    isPastQuestion: i % 14 === 0,
  };
}

function buildOne(subject: Subject, i: number): Question {
  const year = yearForIndex(i);
  const base =
    subject === "mathematics"
      ? mathsQuestion(i, year)
      : subject === "english"
        ? englishQuestion(i, year)
        : subject === "science"
          ? scienceQuestion(i, year)
          : languageQuestion(subject, i, year);

  return {
    id: `${subject}-${i + 1}`,
    subject,
    ...base,
  };
}

let cachedBank: Question[] | null = null;

export function getQuestionBank(): Question[] {
  if (cachedBank) return cachedBank;
  const bank: Question[] = [];
  for (const subject of SUBJECTS) {
    for (let i = 0; i < QUESTIONS_PER_SUBJECT; i++) {
      bank.push(buildOne(subject, i));
    }
  }
  cachedBank = bank;
  return bank;
}

/** @deprecated use getQuestionBank */
export const QUESTION_BANK = new Proxy([] as Question[], {
  get(_target, prop, receiver) {
    const bank = getQuestionBank();
    const value = Reflect.get(bank, prop, receiver);
    return typeof value === "function" ? value.bind(bank) : value;
  },
});

export function questionsFor(
  subject: Subject,
  yearGroup: YearGroup,
  pastOnly = false,
  limit = 40,
) {
  return getQuestionBank()
    .filter(
      (item) =>
        item.subject === subject &&
        item.yearGroup === yearGroup &&
        (!pastOnly || item.isPastQuestion),
    )
    .slice(0, limit);
}

export function countQuestions(subject?: Subject) {
  const bank = getQuestionBank();
  if (!subject) return bank.length;
  return bank.filter((q) => q.subject === subject).length;
}

export function normalizeAnswer(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function checkAnswer(question: Question, answer: string) {
  return normalizeAnswer(answer) === normalizeAnswer(question.answer);
}

export { QUESTIONS_PER_SUBJECT };
