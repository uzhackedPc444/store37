import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getStore, storeAction } from './store.functions';
import { localDate } from './domain';
export const storeQuery = (date = localDate(), days = 7) => queryOptions({ queryKey: ['store', date, days], queryFn: () => getStore({ data: { date, days } }), staleTime: 30_000 });
export function useStoreAction() { const client = useQueryClient(); return useMutation({ mutationFn: (data: Parameters<typeof storeAction>[0]['data']) => storeAction({ data }), onSuccess: () => { client.invalidateQueries({ queryKey: ['store'] }); toast.success('Muvaffaqiyatli saqlandi'); }, onError: (error) => toast.error(error.message) }); }