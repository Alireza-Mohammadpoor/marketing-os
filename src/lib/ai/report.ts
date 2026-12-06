// export type Recommendation = { type: 'task' | 'campaign'; title: string; detail: string; rationale: string; priority: 'low' | 'medium' | 'high' };
// export type Report = { facts: string[]; interpretations: string[]; missing_information: string[]; sections: { title: string; body: string }[]; recommendations: Recommendation[] };

// /** Validates untrusted model output. Throws instead of storing anything malformed. */
// export function parseReport(text: string): Report {
//   const raw = JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/g, ''));
//   const str = (v: unknown, max: number) => { if (typeof v !== 'string' || !v.trim()) throw new Error('Invalid text'); return v.trim().slice(0, max); };
//   const list = <T,>(v: unknown, f: (x: any) => T) => { if (!Array.isArray(v)) throw new Error('Invalid list'); return v.slice(0, 20).map(f); };
//   const one = <T extends string>(v: unknown, allowed: T[]) => { if (!allowed.includes(v as T)) throw new Error('Invalid option'); return v as T; };
//   return {
//     facts: list(raw?.facts, (x) => str(x, 600)), interpretations: list(raw.interpretations, (x) => str(x, 600)),
//     missing_information: list(raw.missing_information, (x) => str(x, 600)),
//     sections: list(raw.sections, (s) => ({ title: str(s?.title, 120), body: str(s?.body, 3000) })),
//     recommendations: list(raw.recommendations, (r) => ({ type: one(r?.type, ['task', 'campaign']), title: str(r.title, 160), detail: str(r.detail, 3000), rationale: str(r.rationale, 1000), priority: one(r.priority, ['low', 'medium', 'high']) })),
//   };
// }
// export const providerMessage = (status: number) =>
//   status === 401 || status === 403 ? 'GapGPT rejected the API key or access.' : status === 429 ? 'GapGPT rate or usage limit reached. Try later.' : `GapGPT request failed (HTTP ${status}).`;





export type Recommendation = {
  type: 'task' | 'campaign';
  title: string;
  detail: string;
  rationale: string;
  priority: 'low' | 'medium' | 'high';
};

export type Report = {
  facts: string[];
  interpretations: string[];
  missing_information: string[];
  sections: { title: string; body: string }[];
  recommendations: Recommendation[];
};

/** Validates untrusted model output. Throws instead of storing malformed data. */
export function parseReport(text: string): Report {
  const parsed: unknown = JSON.parse(
    text.trim().replace(/^```(?:json)?\s*|\s*```$/g, '')
  );

  const object = (value: unknown): Record<string, unknown> => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      throw new Error('Invalid object');
    }

    return value as Record<string, unknown>;
  };

  const str = (value: unknown, max: number): string => {
    if (typeof value !== 'string' || !value.trim()) {
      throw new Error('Invalid text');
    }

    return value.trim().slice(0, max);
  };

  const list = <T,>(
    value: unknown,
    transform: (item: unknown) => T
  ): T[] => {
    if (!Array.isArray(value)) {
      throw new Error('Invalid list');
    }

    return value.slice(0, 20).map(transform);
  };

  const one = <T extends string>(value: unknown, allowed: T[]): T => {
    if (typeof value !== 'string' || !allowed.includes(value as T)) {
      throw new Error('Invalid option');
    }

    return value as T;
  };

  const raw = object(parsed);

  return {
    facts: list(raw.facts, (item) => str(item, 600)),

    interpretations: list(raw.interpretations, (item) =>
      str(item, 600)
    ),

    missing_information: list(raw.missing_information, (item) =>
      str(item, 600)
    ),

    sections: list(raw.sections, (item) => {
      const section = object(item);

      return {
        title: str(section.title, 120),
        body: str(section.body, 3000),
      };
    }),

    recommendations: list(raw.recommendations, (item) => {
      const recommendation = object(item);

      return {
        type: one(recommendation.type, ['task', 'campaign']),
        title: str(recommendation.title, 160),
        detail: str(recommendation.detail, 3000),
        rationale: str(recommendation.rationale, 1000),
        priority: one(recommendation.priority, ['low', 'medium', 'high']),
      };
    }),
  };
}

export const providerMessage = (status: number) =>
  status === 401 || status === 403
    ? 'GapGPT rejected the API key or access.'
    : status === 429
      ? 'GapGPT rate or usage limit reached. Try later.'
      : `GapGPT request failed (HTTP ${status}).`;
