import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import type { Json } from '@/integrations/supabase/types';

export const getStore = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), days: z.number().int().min(1).max(366) })).handler(async ({ data, context }) => {
  const { data: result, error } = await context.supabase.rpc('store_overview', { p_date: data.date, p_days: data.days });
  if (error) throw new Error(error.message);
  return result;
});
export const storeAction = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ action: z.enum(['product', 'archive', 'movement', 'sale', 'refund', 'customer', 'repayment', 'expense', 'other_income', 'supplier', 'purchase', 'supplier_payment', 'category', 'settings', 'read_notifications', 'report']), payload: z.record(z.string(), z.json()) })).handler(async ({ data, context }) => {
  const { data: result, error } = await context.supabase.rpc('store_action', { p_action: data.action, p_data: data.payload as Json });
  if (error) throw new Error(error.message);
  return result;
});
export const changeOwnerPassword = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ current: z.string().min(1), password: z.string().min(12) })).handler(async ({ data, context }) => {
  const { data: role, error: roleError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'superadmin' });
  if (roleError || !role) throw new Error('Kirish taqiqlangan');
  const { data: userData, error: userError } = await context.supabase.auth.getUser();
  const email = userData.user?.email;
  if (userError || !email) throw new Error('Hisob topilmadi');
  const { error: updateError } = await context.supabase.auth.updateUser({ password: data.password, current_password: data.current });
  if (updateError) throw new Error(updateError.message);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.auth.admin.updateUserById(context.userId, { app_metadata: { ...userData.user.app_metadata, must_change_password: false } });
  if (error) throw new Error('Parol yangilandi, ammo ruxsatni yangilash amalga oshmadi. Qayta urinib ko‘ring.');
  return { ok: true };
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
  const { error } = await context.supabase.from('profiles').update({ display_name: data.display_name, preferences: data.preferences as Json }).eq('id', context.userId);
  if (error) throw new Error(error.message);
  return { ok: true };
});