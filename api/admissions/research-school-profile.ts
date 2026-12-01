// @ts-nocheck
import { researchSchoolProfile } from '../../scripts/school_profile_research.mjs';
import { AUDITED_INSTITUTIONS_300 } from '../../src/data/auditedInstitutionsData';
import { getInstitutionPolicyByCode } from '../../src/data/institutionPolicyDirectory.js';

export const maxDuration = 60;

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  try {
    const body = typeof req.body === 'string'
      ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })()
      : (req.body || {});
    const forwarded = req.headers?.['x-forwarded-for'];
    const clientKey = (Array.isArray(forwarded) ? forwarded[0] : forwarded || req.socket?.remoteAddress || 'vercel-client').toString();

    const result = await researchSchoolProfile({
      body,
      clientKey,
      env: process.env,
      loadInstitutions: async () => AUDITED_INSTITUTIONS_300,
      loadPolicy: async (institutionCode: string) => getInstitutionPolicyByCode(institutionCode)
    });

    for (const [name, value] of Object.entries(result.headers || {})) {
      res.setHeader(name, value);
    }
    return res.status(result.status).json(result.body);
  } catch (err: any) {
    console.warn('[Vercel research-school-profile]', err?.message);
    return res.status(500).json({
      success: false,
      error: 'Không thể xử lý yêu cầu tra cứu trường lúc này.'
    });
  }
}
