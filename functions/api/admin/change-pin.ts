import { PagesFunction, Env } from '../../types';
import {
  ADMIN_SECURITY_HEADERS,
  createCorsPreflightResponse,
  requireEdgeAdminAuth
} from '../../lib/adminAuth';

export const onRequestOptions: PagesFunction<Env> = async () => {
  return createCorsPreflightResponse('POST, OPTIONS');
};

/**
 * POST /api/admin/change-pin
 * Protected by admin JWT. On Cloudflare Pages serverless runtime, ADMIN_PIN is managed
 * as an encrypted Cloudflare Pages Secret rather than a writable local filesystem file.
 */
export const onRequestPost: PagesFunction<Env> = async (context) => {
  const authResult = await requireEdgeAdminAuth(context.request, context.env);
  if (!authResult.authorized) {
    return authResult.response;
  }

  return new Response(
    JSON.stringify({
      error:
        'در حالت استقرار کلودفلر پیجز (Serverless)، رمز عبور مدیریت از طریق متغیر امن ADMIN_PIN در پنل کلودفلر (Settings -> Environment Variables) تنظیم و تغییر داده می‌شود.'
    }),
    { status: 400, headers: ADMIN_SECURITY_HEADERS }
  );
};
