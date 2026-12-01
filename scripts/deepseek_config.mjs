import { HARDCODED_DEEPSEEK_API_KEY } from '../src/config/aiKeyConfig.js';

/**
 * Resolves the DeepSeek API key for server-side handlers.
 * Priority: Server environment variables (`DEEPSEEK_API_KEY`, `DAMINFINITE`, `DAMINFINiTE`)
 * followed by optional centralized config constant `HARDCODED_DEEPSEEK_API_KEY`.
 */
export function resolveServerDeepSeekKey(env = process.env) {
  for (const name of ['DEEPSEEK_API_KEY', 'DAMINFINITE', 'DAMINFINiTE']) {
    const value = env?.[name];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return typeof HARDCODED_DEEPSEEK_API_KEY === 'string' ? HARDCODED_DEEPSEEK_API_KEY.trim() : '';
}
