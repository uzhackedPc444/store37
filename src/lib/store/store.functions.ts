import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import type { StoreData } from './types';
import type { Json } from '@/integrations/supabase/types';

export const getStore = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), days: z.number().int().min(1).max(366) })).handler(async ({ data, context }) => {
  const { data: result, error } = await context.supabase.rpc('store_overview', { p_date: data.date, p_days: data.days });
  if (error) throw new Error(error.message);
  return result as unknown as StoreData;
});
export const storeAction = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ action: z.enum(['product', 'archive', 'movement', 'sale', 'refund', 'customer', 'repayment', 'expense', 'other_income', 'supplier', 'purchase', 'supplier_payment', 'category', 'settings', 'read_notifications', 'report']), payload: z.record(z.string(), z.unknown()) })).handler(async ({ data, context }) => {
  const { data: result, error } = await context.supabase.rpc('store_action', { p_action: data.action, p_data: data.payload as Json });
  if (error) throw new Error(error.message);
  return result as Record<string, unknown>;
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