import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import MembresClient from './MembresClient';
import type { Membre } from './MembresClient';

export default async function MembresPage() {
  const supabase = createClient();

  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect('/signin');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('membres')
    .select('*')
    .eq('actif', true)
    .order('nom', { ascending: true });

  if (error) {
    console.error('Erreur membres:', error.message);
  }

  return <MembresClient membres={(data as Membre[]) ?? []} userId={user.id} />;
}
