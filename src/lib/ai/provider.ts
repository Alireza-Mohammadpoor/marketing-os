import 'server-only';
import { providerMessage } from './report';
export class AiError extends Error {}
export async function complete(system: string, user: string): Promise<string> {
  const { GAPGPT_API_KEY: key, GAPGPT_BASE_URL: base, GAPGPT_MODEL: model } = process.env;
  if (!key || !base || !model) throw new AiError('AI is not configured. Set GAPGPT_API_KEY, GAPGPT_BASE_URL and GAPGPT_MODEL, then restart.');
  if (!base.startsWith('https://')) throw new AiError('GAPGPT_BASE_URL must use https.');
  try {
    const res = await fetch(`${base.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST', signal: AbortSignal.timeout(55_000), cache: 'no-store',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, max_tokens: 4000, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
    });
    if (!res.ok) throw new AiError(providerMessage(res.status));
    const text = (await res.json())?.choices?.[0]?.message?.content;
    if (typeof text !== 'string') throw new AiError('GapGPT returned an unexpected response.');
    return text;
  } catch (e) {
    if (e instanceof AiError) throw e;
    throw new AiError(e instanceof Error && e.name === 'TimeoutError' ? 'GapGPT timed out.' : 'Could not reach GapGPT or read its response.');
  }
}
