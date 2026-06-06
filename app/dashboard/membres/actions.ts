'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

export async function ajouterMembre(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Non authentifié');

  const membre = {
    nom: String(formData.get('nom')).trim(),
    prenom: String(formData.get('prenom')).trim(),
    telephone: String(formData.get('telephone')).trim() || null,
    email: String(formData.get('email')).trim() || null,
    date_naissance: String(formData.get('date_naissance')) || null,
    famille_impact: String(formData.get('famille_impact')).trim() || null,
    statut: String(formData.get('statut')) || 'Visiteur',
    notes: String(formData.get('notes')).trim() || null,
    berger_id: user.id,
    actif: true
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('membres').insert([membre]);
  if (error) throw new Error(error.message);

  revalidatePath('/dashboard/membres');
}

export async function marquerPresent(membreId: string) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Non authentifié');

  const today = new Date().toISOString().split('T')[0];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('membres')
    .update({ derniere_presence: today })
    .eq('id', membreId);

  if (error) throw new Error(error.message);

  revalidatePath('/dashboard/membres');
}

export async function modifierMembre(membreId: string, formData: FormData) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Non authentifié');

  const updates = {
    nom: String(formData.get('nom')).trim(),
    prenom: String(formData.get('prenom')).trim(),
    telephone: String(formData.get('telephone')).trim() || null,
    email: String(formData.get('email')).trim() || null,
    date_naissance: String(formData.get('date_naissance')) || null,
    famille_impact: String(formData.get('famille_impact')).trim() || null,
    statut: String(formData.get('statut')) || 'Visiteur',
    notes: String(formData.get('notes')).trim() || null
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('membres')
    .update(updates)
    .eq('id', membreId);

  if (error) throw new Error(error.message);

  revalidatePath('/dashboard/membres');
}
