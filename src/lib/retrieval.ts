// A complete lexical retriever: tokenise, weight by TF-IDF, rank by cosine similarity.
// The hero runs this in the visitor's browser, so what it shows is the real computation.

export interface Passage {
  id: string;
  title: string;
  /** Two words on what it is, for display only. */
  kind: string;
  text: string;
  href: string;
}

export interface Hit {
  passage: Passage;
  score: number;
}

const STOPWORDS = new Set(
  ('a an and are as at be been but by can did do does for from had has have he her his how i in into is it its ' +
    'me my of on or our she show so that the their them then these they this to up was we were what when where ' +
    'which while who why will with you your project projects built build work works use uses used using').split(' ')
);

/** Light suffix stripping, enough to match "models" with "model" and "scanning" with "scan". */
export function stem(word: string): string {
  let w = word;
  if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 3 && w[w.length - 1] === w[w.length - 2] && !/[ls]$/.test(w)) w = w.slice(0, -1);
  return w;
}

export const words = (text: string) => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

export const terms = (text: string) =>
  words(text)
    .filter((w) => !STOPWORDS.has(w))
    .map(stem);

type Vector = Map<string, number>;

function norm(v: Vector) {
  let sum = 0;
  v.forEach((x) => (sum += x * x));
  return Math.sqrt(sum);
}

export function createIndex(passages: Passage[]) {
  const docs = passages.map((p) => terms(`${p.title} ${p.text}`));
  const df = new Map<string, number>();
  docs.forEach((d) => new Set(d).forEach((t) => df.set(t, (df.get(t) ?? 0) + 1)));

  const idf = (t: string) => Math.log((1 + docs.length) / (1 + (df.get(t) ?? 0))) + 1;
  const vectorise = (ts: string[]): Vector => {
    const v: Vector = new Map();
    ts.forEach((t) => v.set(t, (v.get(t) ?? 0) + idf(t)));
    return v;
  };

  const vectors = docs.map(vectorise);
  const norms = vectors.map(norm);

  return {
    has: (t: string) => df.has(t),
    search(query: string): Hit[] {
      const q = vectorise(terms(query));
      const qn = norm(q);
      return passages.map((passage, i) => {
        let dot = 0;
        q.forEach((x, t) => (dot += x * (vectors[i].get(t) ?? 0)));
        return { passage, score: qn && norms[i] ? dot / (qn * norms[i]) : 0 };
      });
    },
  };
}
