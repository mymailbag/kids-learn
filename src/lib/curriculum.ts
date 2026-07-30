import type { Subject, YearGroup } from "./subjects";
import { SUBJECT_LABELS, YEAR_GROUP_META } from "./subjects";

/**
 * British National Curriculum alignment for Years 4–9.
 * Source collection: https://www.gov.uk/government/collections/national-curriculum
 * Framework covers KS1–KS4 programmes of study (DfE). Years 4–6 = KS2; Years 7–9 = KS3.
 * French follows statutory MFL. Yoruba / Hausa / Igbo follow MFL skill strands
 * (listen, speak, read, write) as additional languages beyond the statutory list.
 */
export type CurriculumUnit = {
  subject: Subject;
  yearGroup: YearGroup;
  strand: string;
  topics: string[];
  NCRef: string;
};

const ENGLISH: Record<YearGroup, { strand: string; topics: string[] }> = {
  4: {
    strand: "Reading, writing & spoken language (lower KS2)",
    topics: [
      "Retrieve & record information from non-fiction",
      "Infer characters' feelings from actions",
      "Use fronted adverbials",
      "Organise paragraphs around a theme",
      "Standard English verb forms",
      "Expanded noun phrases",
      "Apostrophes for possession",
      "Dictionaries & word families",
    ],
  },
  5: {
    strand: "Reading, writing & spoken language (upper KS2)",
    topics: [
      "Distinguish fact & opinion",
      "Relative clauses",
      "Modal verbs & adverbs of possibility",
      "Cohesive devices across paragraphs",
      "Parenthesis (brackets, dashes, commas)",
      "Converting nouns/adjectives into verbs",
      "Formal vs informal vocabulary",
      "Summarising main ideas",
    ],
  },
  6: {
    strand: "Reading, writing & spoken language (upper KS2)",
    topics: [
      "Evaluate authors' language choices",
      "Passive voice",
      "Semi-colons, colons & dashes",
      "Hyphenated compounds",
      "Register for audience & purpose",
      "Cohesive organisation of longer texts",
      "Synonyms & antonyms",
      "Preparing poems & plays to read aloud",
    ],
  },
  7: {
    strand: "KS3 English — reading, writing, grammar",
    topics: [
      "Analysing plot, setting & character",
      "Comparing writers' ideas & perspectives",
      "Accurate, fluent extended writing",
      "Standard English & grammar control",
      "Literary & rhetorical devices",
      "Spoken English for presentations",
      "Vocabulary from reading widely",
      "Drafting, editing & proofreading",
    ],
  },
  8: {
    strand: "KS3 English — reading, writing, grammar",
    topics: [
      "Critical reading of fiction & non-fiction",
      "Structure & organisation of argument",
      "Ambitious vocabulary & precision",
      "Sentence variety for effect",
      "Using evidence & quotation",
      "Audience-aware tone",
      "Studying whole texts",
      "Debating & discussion skills",
    ],
  },
  9: {
    strand: "KS3 English — reading, writing, grammar",
    topics: [
      "Pre-GCSE literary analysis",
      "Crafting coherent essays",
      "Evaluating alternative interpretations",
      "Sophisticated punctuation",
      "Rhetoric & persuasive techniques",
      "Comparing texts thematically",
      "Independent research reading",
      "Formal presentations",
    ],
  },
};

const MATHS: Record<YearGroup, { strand: string; topics: string[] }> = {
  4: {
    strand: "Number, fractions, measurement, geometry",
    topics: [
      "Place value to 4 digits",
      "Add & subtract 4-digit numbers",
      "Times tables to 12×12",
      "Multiply 2-digit & 3-digit by 1-digit",
      "Unit & non-unit fractions",
      "Decimal equivalents (tenths/hundredths)",
      "Perimeter of rectangles",
      "Convert between units of measure",
      "Acute & obtuse angles",
      "Coordinates in first quadrant",
    ],
  },
  5: {
    strand: "Number, fractions, measurement, geometry",
    topics: [
      "Place value to 1,000,000",
      "Multiply & divide by 10/100/1000",
      "Long multiplication",
      "Short division",
      "Compare & order fractions",
      "Percentages as hundredths",
      "Area of rectangles",
      "Volume of cubes & cuboids",
      "Reflex angles & measuring degrees",
      "Reflection & translation",
    ],
  },
  6: {
    strand: "Number, ratio, algebra intro, geometry, statistics",
    topics: [
      "Place value incl. decimals",
      "Long division",
      "Four operations with fractions",
      "Ratio & proportion problems",
      "Simple algebra (formulae, sequences)",
      "Area of parallelograms & triangles",
      "Properties of circles",
      "Pie charts & line graphs",
      "Mean as average",
      "Coordinates in four quadrants",
    ],
  },
  7: {
    strand: "KS3 maths — number, algebra, geometry, stats",
    topics: [
      "Place value & ordering decimals",
      "Directed numbers",
      "Factors, multiples & primes",
      "Fractions, decimals & percentages",
      "Algebraic expressions & simplify",
      "Solve linear equations",
      "Angle facts on lines & triangles",
      "Area & perimeter of composites",
      "Probability scale 0–1",
      "Averages & range",
    ],
  },
  8: {
    strand: "KS3 maths — number, algebra, ratio, geometry",
    topics: [
      "Index laws (integer powers)",
      "Standard form intro",
      "Percentage change",
      "Expand & factorise linear",
      "Linear graphs & gradient",
      "Ratio problems & maps",
      "Pythagoras (intro contexts)",
      "Volume of prisms",
      "Transformations",
      "Scatter graphs & correlation",
    ],
  },
  9: {
    strand: "KS3 maths — towards GCSE foundation",
    topics: [
      "Surds & exact values (intro)",
      "Quadratic expressions (intro)",
      "Simultaneous equations (linear)",
      "Inequalities on number lines",
      "Trigonometry intro (right triangles)",
      "Similar shapes & scale factors",
      "Probability tree diagrams",
      "Cumulative frequency (intro)",
      "Vectors (column) intro",
      "Compound measures (speed/density)",
    ],
  },
};

const SCIENCE: Record<YearGroup, { strand: string; topics: string[] }> = {
  4: {
    strand: "Living things, animals, states, sound, electricity",
    topics: [
      "Grouping living things",
      "Habitats & environment change",
      "Digestive system & teeth",
      "Food chains",
      "States of matter & changes of state",
      "The water cycle",
      "Sound — vibration & pitch",
      "Simple series circuits",
      "Conductors & insulators",
    ],
  },
  5: {
    strand: "Living things, forces, Earth & space, materials",
    topics: [
      "Life cycles of plants & animals",
      "Reproduction in plants & animals",
      "Ageing in humans",
      "Properties & uses of materials",
      "Reversible & irreversible changes",
      "Earth, Sun & Moon",
      "Day, night & seasons",
      "Gravity & air/water resistance",
      "Levers, pulleys & gears",
    ],
  },
  6: {
    strand: "Living things, evolution, light, electricity",
    topics: [
      "Classification including microorganisms",
      "Circulatory system",
      "Diet, exercise & lifestyle",
      "Evolution & inheritance",
      "Fossils & adaptation",
      "How light travels",
      "Shadows & reflection",
      "Circuit symbols & voltage",
      "Comparing circuit components",
    ],
  },
  7: {
    strand: "KS3 science — biology, chemistry, physics",
    topics: [
      "Cells, tissues & organs",
      "Skeletal & muscular systems",
      "Particle model of matter",
      "Elements, compounds & mixtures",
      "Forces & motion intro",
      "Energy stores & transfers",
      "Reproduction in humans",
      "Acids & alkalis",
      "Sound & light waves",
    ],
  },
  8: {
    strand: "KS3 science — biology, chemistry, physics",
    topics: [
      "Nutrition & digestion",
      "Gas exchange & breathing",
      "Periodic table intro",
      "Chemical reactions & equations",
      "Electricity & magnetism",
      "Heating & thermal energy",
      "Photosynthesis",
      "Earth structure & rocks",
      "Pressure in fluids",
    ],
  },
  9: {
    strand: "KS3 science — biology, chemistry, physics",
    topics: [
      "Genetics & DNA intro",
      "Ecosystems & interdependence",
      "Rates of reaction",
      "Energetics of reactions",
      "Motion graphs",
      "Waves — frequency & amplitude",
      "Atomic structure intro",
      "Climate & atmosphere",
      "Working scientifically — variables",
    ],
  },
};

function languageYear(
  year: YearGroup,
  language: string,
  vocab: string[],
): { strand: string; topics: string[] } {
  const ks = YEAR_GROUP_META[year].keyStage;
  if (ks === "KS2") {
    return {
      strand: `${language} — KS2 MFL skills (listen, speak, read, write)`,
      topics: [
        `Greetings & introductions in ${language}`,
        `Numbers & classroom phrases`,
        `Everyday vocabulary: ${vocab.slice(0, 3).join(", ")}`,
        "Simple questions & answers",
        "Pronunciation & phonics patterns",
        "Reading short familiar phrases",
        "Writing words & short sentences",
        "Cultural facts & celebrations",
      ],
    };
  }
  return {
    strand: `${language} — KS3 MFL (grammar, topics, culture)`,
    topics: [
      "Present tense of common verbs",
      "Describing people & places",
      "Opinions with reasons",
      "Past / near-future time frames (intro)",
      "Role-play transactions",
      "Reading short authentic texts",
      "Writing linked sentences & paragraphs",
      "Culture, geography & traditions",
      ...vocab.slice(0, 2).map((v) => `Topic vocabulary: ${v}`),
    ],
  };
}

export function curriculumFor(subject: Subject, yearGroup: YearGroup): CurriculumUnit {
  let strand = "";
  let topics: string[] = [];
  let NCRef = "https://www.gov.uk/government/collections/national-curriculum";

  switch (subject) {
    case "english": {
      const u = ENGLISH[yearGroup];
      strand = u.strand;
      topics = u.topics;
      NCRef =
        "https://www.gov.uk/government/publications/national-curriculum-in-england-english-programmes-of-study";
      break;
    }
    case "mathematics": {
      const u = MATHS[yearGroup];
      strand = u.strand;
      topics = u.topics;
      NCRef =
        "https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study";
      break;
    }
    case "science": {
      const u = SCIENCE[yearGroup];
      strand = u.strand;
      topics = u.topics;
      NCRef =
        "https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study";
      break;
    }
    case "french": {
      const u = languageYear(yearGroup, "French", [
        "family",
        "food",
        "hobbies",
        "school",
        "weather",
      ]);
      strand = u.strand;
      topics = u.topics;
      NCRef =
        "https://www.gov.uk/government/publications/national-curriculum-in-england-languages-programmes-of-study";
      break;
    }
    case "yoruba": {
      const u = languageYear(yearGroup, "Yoruba", [
        "family",
        "food",
        "home",
        "market",
        "festivals",
      ]);
      strand = u.strand;
      topics = u.topics;
      NCRef =
        "https://www.gov.uk/government/publications/national-curriculum-in-england-languages-programmes-of-study";
      break;
    }
    case "hausa": {
      const u = languageYear(yearGroup, "Hausa", [
        "family",
        "greetings",
        "food",
        "travel",
        "community",
      ]);
      strand = u.strand;
      topics = u.topics;
      NCRef =
        "https://www.gov.uk/government/publications/national-curriculum-in-england-languages-programmes-of-study";
      break;
    }
    case "igbo": {
      const u = languageYear(yearGroup, "Igbo", [
        "family",
        "greetings",
        "food",
        "school",
        "proverbs",
      ]);
      strand = u.strand;
      topics = u.topics;
      NCRef =
        "https://www.gov.uk/government/publications/national-curriculum-in-england-languages-programmes-of-study";
      break;
    }
  }

  return { subject, yearGroup, strand, topics, NCRef };
}

export function allCurriculumUnits(): CurriculumUnit[] {
  const units: CurriculumUnit[] = [];
  for (const subject of Object.keys(SUBJECT_LABELS) as Subject[]) {
    for (const year of [4, 5, 6, 7, 8, 9] as YearGroup[]) {
      units.push(curriculumFor(subject, year));
    }
  }
  return units;
}
