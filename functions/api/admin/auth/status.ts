import { PagesFunction, Env } from '../../../types';
import {
  ADMIN_SECURITY_HEADERS,
  createCorsPreflightResponse,
  extractAdminToken
} from '../../../lib/adminAuth';
import { verifyAdminJwt } from '../../../lib/edgeSecurity';

export const onRequestOptions: PagesFunction<Env> = async () => {
  return createCorsPreflightResponse('GET, OPTIONS');
};

/**
 * GET /api/admin/auth/status
 * Checks whether ADMIN_PIN is configured and if the caller carries a valid admin JWT.
 */
export const onRequestGet: PagesFunction<Env> = async (context) => {
  const pinConfigured = Boolean(context.env.ADMIN_PIN?.trim());
  const token = extractAdminToken(context.request);
  const jwtSecret = context.env.ADMIN_JWT_SECRET?.trim() || '';

  let isAuthenticated = false;
  if (token && jwtSecret.length >= 32) {
    const verified = await verifyAdminJwt(token, jwtSecret);
    isAuthenticated = verified.valid;
  }

  return new Response(
    JSON.stringify({
      success: true,
      pinConfigured,
      isAuthenticated
    }),
    { status: 200, headers: ADMIN_SECURITY_HEADERS }
  );
};
