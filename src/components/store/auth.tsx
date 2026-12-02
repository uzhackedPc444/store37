import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { ShieldCheck, LockKeyhole, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Brand } from './brand';
import { SubmitButton } from './common';
import { supabase } from '@/integrations/supabase/client';
import { changeOwnerPassword } from '@/lib/store/store.functions';
export function AuthPage({ change = false }: { change?: boolean }) {
 const navigate = useNavigate(); const router = useRouter(); const changePassword = useServerFn(changeOwnerPassword); const [show, setShow] = useState(false); const [pending, setPending] = useState(false); const [error, setError] = useState('');
 useEffect(() => {
  if (change) return;
  let active = true;
  supabase.auth.getUser().then(async ({ data }) => {
   if (!active || !data.user) return;
   const { data: owner } = await supabase.rpc('has_role', { _user_id: data.user.id, _role: 'superadmin' });
   if (!active || !owner) return;
   await navigate({ to: data.user.app_metadata['must_change_password'] !== false ? '/change-password' : '/dashboard', replace: true });
  });
  return () => { active = false; };
 }, [change, navigate]);
 async function submit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault(); setError(''); setPending(true); const form = new FormData(event.currentTarget);
  try {
   if (change) {
    const password = String(form.get('password') ?? '');
    if (password.length < 4) throw new Error('Yangi parol kamida 4 ta belgidan iborat bo‘lishi kerak');
    if (password !== String(form.get('confirm') ?? '')) throw new Error('Yangi parollar bir xil emas');
    const res = await changePassword({ data: { current: String(form.get('current') ?? ''), password } });
    const { error: reloginError } = await supabase.auth.signInWithPassword({ email: res.email, password });
    if (reloginError) await supabase.auth.refreshSession();
    await router.invalidate();
    await navigate({ to: '/dashboard', replace: true });
   } else {
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) throw new Error('Email yoki parol noto‘g‘ri. Qayta urinib ko‘ring.');
    if (!data.user) throw new Error('Kirish amalga oshmadi');
    const { data: owner, error: roleError } = await supabase.rpc('has_role', { _user_id: data.user.id, _role: 'superadmin' });
    if (roleError || !owner) { await supabase.auth.signOut(); throw new Error('Bu hisob uchun kirish huquqi yo‘q'); }
    await navigate({ to: data.user.app_metadata['must_change_password'] !== false ? '/change-password' : '/dashboard', replace: true });
   }
  } catch (err) { setError(err instanceof Error ? err.message : 'Xatolik yuz berdi'); } finally { setPending(false); }
 }
 return <main className="auth-page"><Brand/><section className="auth-card"><div className="auth-security"><ShieldCheck size={22}/></div><h1>{change ? 'Parolni yangilang' : 'Xush kelibsiz'}</h1><p>{change ? 'Hisobingiz xavfsizligi uchun yangi parol belgilang.' : 'Do‘koningizni boshqarish uchun hisobingizga kiring.'}</p><form onSubmit={submit}>{change ? <label>Joriy parol<input name="current" type="password" autoComplete="current-password" required/></label> : <label>Email manzil<input name="email" type="email" placeholder="Email manzilingiz" autoComplete="username" required/></label>}<label>{change ? 'Yangi parol' : 'Parol'}<div className="password-input"><input name="password" type={show ? 'text' : 'password'} autoComplete={change ? 'new-password' : 'current-password'} minLength={change ? 4 : 1} placeholder={change ? 'Kamida 4 ta belgi' : 'Parolingizni kiriting'} required/><Button type="button" variant="ghost" size="icon" aria-label={show ? 'Parolni yashirish' : 'Parolni ko‘rsatish'} onClick={() => setShow(!show)}>{show ? <EyeOff/> : <Eye/>}</Button></div></label>{change && <label>Yangi parolni takrorlang<input name="confirm" type="password" autoComplete="new-password" minLength={4} required/></label>}{error && <div className="error-text" role="alert">{error}</div>}<SubmitButton pending={pending} label={change ? 'Parolni saqlash' : 'Hisobga kirish'}/>{change && <Button type="button" variant="ghost" size="sm" onClick={async () => { await supabase.auth.signOut(); await navigate({ to: '/', replace: true }); }}>Chiqish</Button>}</form></section><p className="auth-caption"><LockKeyhole size={12}/> Faqat do‘kon egasi uchun · Himoyalangan kirish</p><footer className="auth-footer">STORE CONTROL © 2026 · Asia/Tashkent</footer></main>;
}
