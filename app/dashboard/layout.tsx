import { createClient } from '@/utils/supabase/server';
import { getUserDetails, getSubscription } from '@/utils/supabase/queries';
import { redirect } from 'next/navigation';
import DashboardSidebar from './DashboardSidebar';

export default async function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect('/signin');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyClient = supabase as any;
  const [userDetails, subscription] = await Promise.all([
    getUserDetails(anyClient),
    getSubscription(anyClient)
  ]);

  // On réutilise full_name comme nom d'église (champ configurable dans Paramètres)
  const nomEglise = userDetails?.full_name ?? null;

  // Nom du plan Stripe actif
  const planNom =
    (subscription as any)?.prices?.products?.name ?? null;
  const planStatut = subscription?.status ?? null;

  return (
    <div className="flex h-[calc(100dvh-4rem)] md:h-[calc(100dvh-5rem)]">
      <DashboardSidebar
        nomEglise={nomEglise}
        planNom={planNom}
        planStatut={planStatut}
      />
      <main className="flex-1 overflow-y-auto bg-black">
        {children}
      </main>
    </div>
  );
}
