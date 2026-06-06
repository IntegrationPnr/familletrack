import { createClient } from '@/utils/supabase/server';
import { getUserDetails, getSubscription } from '@/utils/supabase/queries';
import { updateName, updateEmail } from '@/utils/auth-helpers/server';
import Card from '@/components/ui/Card';
import ParametresForm from './ParametresForm';

export default async function ParametresPage() {
  const supabase = createClient();

  const {
    data: { user }
  } = await supabase.auth.getUser();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyClient = supabase as any;
  const [userDetails, subscription] = await Promise.all([
    getUserDetails(anyClient),
    getSubscription(anyClient)
  ]);

  const planNom = (subscription as any)?.prices?.products?.name ?? null;
  const planStatut = subscription?.status ?? null;

  const periodeDebut = subscription?.current_period_start
    ? new Date(subscription.current_period_start).toLocaleDateString('fr-FR')
    : null;
  const periodeFin = subscription?.current_period_end
    ? new Date(subscription.current_period_end).toLocaleDateString('fr-FR')
    : null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Paramètres</h1>
        <p className="text-zinc-400 mt-1 text-sm">
          Gérez les informations de votre compte et de votre église
        </p>
      </div>

      {/* Nom de l'église */}
      <ParametresForm
        nomEglise={userDetails?.full_name ?? ''}
        email={user?.email ?? ''}
      />

      {/* Abonnement */}
      <Card
        title="Abonnement actif"
        description="Détails de votre plan FamilleTrack"
        footer={
          <a
            href="/account"
            className="text-sm text-[#c9a227] hover:underline"
          >
            Gérer l'abonnement →
          </a>
        }
      >
        <div className="mt-4 space-y-3">
          {planNom ? (
            <>
              <div className="flex items-center justify-between py-2 border-b border-zinc-800">
                <span className="text-sm text-zinc-400">Plan</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#3d2e00] text-[#c9a227] text-sm font-semibold">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      planStatut === 'active' || planStatut === 'trialing'
                        ? 'bg-[#c9a227]'
                        : 'bg-zinc-500'
                    }`}
                  />
                  {planNom}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-zinc-800">
                <span className="text-sm text-zinc-400">Statut</span>
                <span className="text-sm text-white capitalize">
                  {planStatut === 'active'
                    ? 'Actif'
                    : planStatut === 'trialing'
                      ? 'Période d\'essai'
                      : planStatut ?? '—'}
                </span>
              </div>
              {periodeDebut && periodeFin && (
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-zinc-400">Période en cours</span>
                  <span className="text-sm text-zinc-300">
                    {periodeDebut} → {periodeFin}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="py-4 text-center">
              <p className="text-zinc-500 text-sm">Aucun abonnement actif.</p>
              <a
                href="/"
                className="inline-block mt-3 text-sm text-[#c9a227] hover:underline"
              >
                Voir les formules →
              </a>
            </div>
          )}
        </div>
      </Card>

      {/* Sécurité */}
      <Card
        title="Sécurité"
        description="Gérez votre mot de passe et vos accès"
      >
        <div className="mt-4">
          <a
            href="/signin/forgot_password"
            className="inline-flex items-center gap-2 text-sm text-[#c9a227] hover:underline"
          >
            Changer mon mot de passe →
          </a>
        </div>
      </Card>
    </div>
  );
}
