import type { Subject } from "./subjects";
import { SUBJECT_LABELS } from "./subjects";

export type LibraryLink = {
  id: string;
  subject: Subject;
  title: string;
  url: string;
  description: string;
};

/** Curated further-study links for My Library (British NC–aligned). */
export const FURTHER_STUDY_LINKS: LibraryLink[] = [
  {
    id: "eng-bbc",
    subject: "english",
    title: "BBC Bitesize English",
    url: "https://www.bbc.co.uk/bitesize/subjects/zv48q6f",
    description: "KS2–KS3 English reading, writing and grammar.",
  },
  {
    id: "eng-nc",
    subject: "english",
    title: "DfE English programmes of study",
    url: "https://www.gov.uk/government/publications/national-curriculum-in-england-english-programmes-of-study",
    description: "Official National Curriculum English guidance.",
  },
  {
    id: "maths-bbc",
    subject: "mathematics",
    title: "BBC Bitesize Maths",
    url: "https://www.bbc.co.uk/bitesize/subjects/z826n39",
    description: "Primary and secondary maths practice.",
  },
  {
    id: "maths-nc",
    subject: "mathematics",
    title: "DfE Mathematics programmes of study",
    url: "https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study",
    description: "Official National Curriculum maths guidance.",
  },
  {
    id: "sci-bbc",
    subject: "science",
    title: "BBC Bitesize Science",
    url: "https://www.bbc.co.uk/bitesize/subjects/z2pfb9q",
    description: "Biology, chemistry and physics explainers.",
  },
  {
    id: "sci-nc",
    subject: "science",
    title: "DfE Science programmes of study",
    url: "https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study",
    description: "Official National Curriculum science guidance.",
  },
  {
    id: "fr-bbc",
    subject: "french",
    title: "BBC Bitesize French",
    url: "https://www.bbc.co.uk/bitesize/subjects/z39d7ty",
    description: "French vocabulary and grammar for school.",
  },
  {
    id: "fr-nc",
    subject: "french",
    title: "DfE Languages programmes of study",
    url: "https://www.gov.uk/government/publications/national-curriculum-in-england-languages-programmes-of-study",
    description: "Official MFL National Curriculum guidance.",
  },
  {
    id: "yo-omniglot",
    subject: "yoruba",
    title: "Yoruba language overview",
    url: "https://www.omniglot.com/writing/yoruba.htm",
    description: "Script, sounds and basics for further study.",
  },
  {
    id: "ha-omniglot",
    subject: "hausa",
    title: "Hausa language overview",
    url: "https://www.omniglot.com/writing/hausa.htm",
    description: "Writing system and language basics.",
  },
  {
    id: "ig-omniglot",
    subject: "igbo",
    title: "Igbo language overview",
    url: "https://www.omniglot.com/writing/igbo.htm",
    description: "Writing system and language basics.",
  },
  {
    id: "nc-home",
    subject: "english",
    title: "National Curriculum collection (GOV.UK)",
    url: "https://www.gov.uk/government/collections/national-curriculum",
    description: "All DfE national curriculum documents.",
  },
];

export function linksForSubject(subject?: Subject) {
  if (!subject) return FURTHER_STUDY_LINKS;
  return FURTHER_STUDY_LINKS.filter((l) => l.subject === subject);
}

export function librarySubjectLabel(subject: Subject) {
  return SUBJECT_LABELS[subject];
}
