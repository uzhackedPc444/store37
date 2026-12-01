import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getOwnerProfile, getStore, storeAction, updateOwnerProfile } from './store.functions';
import { localDate } from './domain';
import type { StoreData } from './types';
export const storeQuery = (date = localDate(), days = 7) => queryOptions({ queryKey: ['store', date, days], queryFn: async () => (await getStore({ data: { date, days } })) as unknown as StoreData, staleTime: 30_000 });
export function useStoreAction() { const client = useQueryClient(); return useMutation({ mutationFn: (data: Parameters<typeof storeAction>[0]['data']) => storeAction({ data }), onSuccess: () => { client.invalidateQueries({ queryKey: ['store'] }); toast.success('Muvaffaqiyatli saqlandi'); }, onError: (error) => toast.error(error.message) }); }
export const ownerProfileQuery = () => queryOptions({ queryKey: ['owner-profile'], queryFn: () => getOwnerProfile(), staleTime: 60_000 });
export function useUpdateOwnerProfile() { const client = useQueryClient(); return useMutation({ mutationFn: (data: Parameters<typeof updateOwnerProfile>[0]['data']) => updateOwnerProfile({ data }), onSuccess: () => { client.invalidateQueries({ queryKey: ['owner-profile'] }); toast.success('Profil saqlandi'); }, onError: (error) => toast.error(error.message) }); }