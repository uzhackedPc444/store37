import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import type { Database, Json } from '@/integrations/supabase/types';

export const getStore = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), days: z.number().int().min(1).max(366) })).handler(async ({ data, context }) => {
  const { data: result, error } = await context.supabase.rpc('store_overview', { p_date: data.date, p_days: data.days });
  if (error) throw new Error(error.message);
  return result;
});
export const storeAction = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ action: z.enum(['product', 'archive', 'movement', 'sale', 'refund', 'customer', 'repayment', 'debt_write_off', 'expense', 'other_income', 'supplier', 'purchase', 'supplier_payment', 'category', 'settings', 'read_notifications', 'report']), payload: z.record(z.string(), z.json()) })).handler(async ({ data, context }) => {
  const { data: result, error } = await context.supabase.rpc('store_action', { p_action: data.action, p_data: data.payload as Json });
  if (error) throw new Error(error.message);
  return result;
});
export const changeOwnerPassword = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ current: z.string().min(1), password: z.string().min(4, 'Yangi parol kamida 4 ta belgidan iborat bo‘lishi kerak') })).handler(async ({ data, context }) => {
  const { data: role, error: roleError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'superadmin' });
  if (roleError || !role) throw new Error('Kirish taqiqlangan');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(context.userId);
  const email = userData.user?.email;
  if (userError || !email) throw new Error('Hisob topilmadi');
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']!;
  const verifyClient = createClient<Database>(process.env['SUPABASE_URL']!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined);
        if (init?.headers) new Headers(init.headers).forEach((v, k) => h.set(k, v));
        if (key.startsWith('sb_') && h.get('Authorization') === `Bearer ${key}`) h.delete('Authorization');
        h.set('apikey', key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const { error: signInError } = await verifyClient.auth.signInWithPassword({ email, password: data.current });
  if (signInError) throw new Error('Joriy parol noto‘g‘ri');
  const { error } = await supabaseAdmin.auth.admin.updateUserById(context.userId, {
    password: data.password,
    app_metadata: { ...userData.user.app_metadata, must_change_password: false },
  });
  if (error) {
    if (/at least (\d+) characters/i.test(error.message)) {
      const min = error.message.match(/at least (\d+) characters/i)?.[1] ?? '6';
      throw new Error(`Tizim xavfsizligi kamida ${min} ta belgili parol talab qiladi`);
    }
    throw new Error(error.message);
  }
  return { ok: true, email };
});
export const getOwnerProfile = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('profiles').select('id, display_name, avatar_path, preferences').eq('id', context.userId).maybeSingle();
  if (error) throw new Error(error.message);
  const prefs = (data?.preferences && typeof data.preferences === 'object' && !Array.isArray(data.preferences) ? data.preferences : {}) as Record<string, unknown>;
  return {
    id: context.userId,
    display_name: data?.display_name ?? 'Do‘kon egasi',
    avatar_path: data?.avatar_path ?? null,
    preferences: {
      default_period: Number(prefs['default_period']) || 7,
      compact_tables: Boolean(prefs['compact_tables']),
      sound_on_scan: prefs['sound_on_scan'] !== false,
    },
  };
});
export const updateOwnerProfile = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  display_name: z.string().trim().min(2).max(80),
  preferences: z.object({ default_period: z.number().int().min(7).max(90), compact_tables: z.boolean(), sound_on_scan: z.boolean() }),
})).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from('profiles').update({ display_name: data.display_name, preferences: data.preferences }).eq('id', context.userId);
  if (error) throw new Error(error.message);
  return { ok: true };
});