/// <reference types="astro/client" />
import type { D1Database } from '@cloudflare/workers-types';

export interface Env {
  DB: D1Database;
  ASSETS: { fetch: (req: Request | string) => Promise<Response> };
  SYNC_SECRET?: string;
  APPS_SCRIPT_URL?: string;
  TURNSTILE_SECRET_KEY?: string;
  PUBLIC_TURNSTILE_SITE_KEY?: string;
  PUBLIC_SITE_URL?: string;
  SITE_NAME?: string;
  /** Base64 of 32 random bytes. Encrypts admin TOTP secrets. Required before admins can sign in. */
  MFA_ENC_KEY?: string;
}

declare global {
  namespace App {
    interface Locals {
      runtime: {
        env: Env;
        ctx: { waitUntil(p: Promise<unknown>): void };
        cf?: unknown;
        caches: unknown;
      };
      admin?: AdminSession;
      clientIp: string;
    }
  }
}

export interface AdminSession {
  adminId: number;
  email: string;
  displayName: string;
  role: 'super_admin' | 'content_manager' | 'enrollment_manager' | 'finance_manager';
  csrfToken: string;
  mfaEnabled: boolean;
}
