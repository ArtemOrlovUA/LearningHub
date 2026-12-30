import { AppError } from './errors';
import { MAX_QUIZ_NAME, QUIZ_SIZE } from './plans';

/** Separates the parts of a quiz question in the `quizzes.question` column. */
export const SEP = '|||||';
const LETTERS = 'ABCD';
/** A quiz with fewer usable questions than this is not worth one of 15 monthly quizzes. */
const MIN_QUESTIONS = 5;

export interface Card {
  question: string;
  answer: string;
  context: string;
}

export interface Question {
  question: string;
  options: string[];
  correct: number;
}

export interface QuizRow {
  question: string;
  answer: string;
}

const clean = (value: unknown) =>
  typeof value === 'string' ? value.replaceAll(SEP, ' ').replace(/\s+/g, ' ').trim() : '';

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** "B) Paris" → "Paris". Latin and Cyrillic letters, both ")" and ".". */
const dropLetter = (option: string) => option.replace(/^[A-DА-Гa-dа-г][).]\s+/, '');

/** Reads JSON from the answer of the AI, with or without a code fence around it. */
export function readJson(raw: string): unknown {
  const body = raw
    .replace(/^\s*```(?:json)?/i, '')
    .replace(/```\s*$/, '')
    .trim();
  try {
    return JSON.parse(body);
  } catch {
    const from = body.search(/[[{]/);
    const to = Math.max(body.lastIndexOf(']'), body.lastIndexOf('}'));
    try {
      return JSON.parse(body.slice(from, to + 1));
    } catch {
      throw new AppError('format');
    }
  }
}

export function parseCards(raw: string, max: number): Card[] {
  const data = readJson(raw);
  const seen = new Set<string>();
  const cards: Card[] = [];
  for (const item of Array.isArray(data) ? data : []) {
    const card = {
      question: clean(item?.question),
      answer: clean(item?.answer),
      context: clean(item?.context),
    };
    const key = card.question.toLowerCase();
    if (!card.question || !card.answer || seen.has(key)) continue;
    seen.add(key);
    cards.push(card);
    if (cards.length === max) break;
  }
  if (!cards.length) throw new AppError('format');
  return cards;
}

export function parseQuiz(raw: string): { name: string; questions: Question[] } {
  const data = readJson(raw) as { name?: unknown; questions?: unknown };
  const questions: Question[] = [];
  for (const item of Array.isArray(data?.questions) ? data.questions : []) {
    const question = clean(item?.question);
    const options: string[] = Array.isArray(item?.options)
      ? item.options.map(clean).map(dropLetter)
      : [];
    const distinct = new Set(options.map((o) => o.toLowerCase()));
    const correct = item?.correctIndex;
    if (!question || options.length !== 4 || options.includes('') || distinct.size !== 4) continue;
    if (!Number.isInteger(correct) || correct < 0 || correct > 3) continue;
    questions.push({ question, options, correct });
    if (questions.length === QUIZ_SIZE) break;
  }
  if (questions.length < MIN_QUESTIONS) throw new AppError('format');
  const name = clean(data.name).slice(0, MAX_QUIZ_NAME).trim();
  return { name: name || questions[0].question.slice(0, MAX_QUIZ_NAME), questions };
}

/** Models like to put the correct option in the same place, so the order is drawn here. */
export function shuffle({ question, options, correct }: Question, random = Math.random): Question {
  const order = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { question, options: order.map((i) => options[i]), correct: order.indexOf(correct) };
}

export function questionToRow({ question, options, correct }: Question): QuizRow {
  const lettered = options.map((option, i) => `${LETTERS[i]}) ${option}`);
  return { question: [question, ...lettered].join(SEP), answer: lettered[correct] };
}

/** Rows saved earlier can have stray spaces, or an answer given only as a letter. Unusable rows give null. */
export function rowToQuestion(row: QuizRow): Question | null {
  const [question, ...options] = row.question.split(SEP).map((part) => part.trim());
  if (!question || options.length < 4) return null;
  const four = options.slice(0, 4);
  const answer = row.answer.trim();
  let correct = four.findIndex((option) => same(option, answer));
  if (correct < 0)
    correct = four.findIndex((option) => same(dropLetter(option), dropLetter(answer)));
  if (correct < 0)
    correct = LETTERS.indexOf(answer.match(/^([A-D])[).]?$/i)?.[1].toUpperCase() ?? '?');
  if (correct < 0) return null;
  const lettered = four.every((option) => dropLetter(option) !== option);
  return { question, options: lettered ? four.map(dropLetter) : four, correct };
}
