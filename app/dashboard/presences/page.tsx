import { createClient } from '@/utils/supabase/server';
import PresencesClient from './PresencesClient';

export default async function PresencesPage() {
  const supabase = createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('membres')
    .select('id, nom, prenom, famille_impact, derniere_presence')
    .eq('actif', true)
    .order('nom', { ascending: true });

  if (error) console.error('Erreur présences:', error.message);

  return <PresencesClient membres={data ?? []} />;
}
