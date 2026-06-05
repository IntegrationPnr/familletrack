'use client';

import Button from '@/components/ui/Button';
import type { Tables } from '@/types_db';
import { getStripe } from '@/utils/stripe/client';
import { checkoutWithStripe } from '@/utils/stripe/server';
import { getErrorRedirect } from '@/utils/helpers';
import { User } from '@supabase/supabase-js';
import cn from 'classnames';
import { useRouter, usePathname } from 'next/navigation';
import { useState } from 'react';

type Subscription = Tables<'subscriptions'>;
type Product = Tables<'products'>;
type Price = Tables<'prices'>;
interface ProductWithPrices extends Product {
  prices: Price[];
}
interface PriceWithProduct extends Price {
  products: Product | null;
}
interface SubscriptionWithProduct extends Subscription {
  prices: PriceWithProduct | null;
}

interface Props {
  user: User | null | undefined;
  products: ProductWithPrices[];
  subscription: SubscriptionWithProduct | null;
}

type BillingInterval = 'lifetime' | 'year' | 'month';

const INTERVAL_LABELS: Record<string, string> = {
  month: 'mois',
  year: 'an',
  week: 'semaine',
  day: 'jour'
};

const STATIC_PLANS = [
  {
    name: 'Église Locale',
    price: '5 000',
    currency: 'FCFA',
    features: [
      'Jusqu\'à 200 membres',
      '10 familles d\'impact',
      'Suivi des présences',
      'Rapports PDF'
    ],
    highlight: false
  },
  {
    name: 'Réseau d\'Églises',
    price: '15 000',
    currency: 'FCFA',
    features: [
      'Membres illimités',
      'Familles illimitées',
      'Multi-campus',
      'Tableau de bord bergers'
    ],
    highlight: true
  }
];

export default function Pricing({ user, products, subscription }: Props) {
  const intervals = Array.from(
    new Set(
      products.flatMap((product) =>
        product?.prices?.map((price) => price?.interval)
      )
    )
  );
  const router = useRouter();
  const [billingInterval, setBillingInterval] =
    useState<BillingInterval>('month');
  const [priceIdLoading, setPriceIdLoading] = useState<string>();
  const currentPath = usePathname();

  const handleStripeCheckout = async (price: Price) => {
    setPriceIdLoading(price.id);

    if (!user) {
      setPriceIdLoading(undefined);
      return router.push('/signin/signup');
    }

    const { errorRedirect, sessionId } = await checkoutWithStripe(
      price,
      currentPath
    );

    if (errorRedirect) {
      setPriceIdLoading(undefined);
      return router.push(errorRedirect);
    }

    if (!sessionId) {
      setPriceIdLoading(undefined);
      return router.push(
        getErrorRedirect(
          currentPath,
          'Une erreur inconnue est survenue.',
          'Veuillez réessayer ou contacter le support.'
        )
      );
    }

    const stripe = await getStripe();
    stripe?.redirectToCheckout({ sessionId });

    setPriceIdLoading(undefined);
  };

  if (!products.length) {
    return (
      <section className="bg-black">
        <div className="max-w-6xl px-4 py-8 mx-auto sm:py-24 sm:px-6 lg:px-8">
          <div className="sm:flex sm:flex-col sm:align-center mb-16">
            <h1 className="text-4xl font-extrabold text-white sm:text-center sm:text-6xl">
              Nos formules
            </h1>
            <p className="max-w-2xl m-auto mt-5 text-xl text-zinc-200 sm:text-center sm:text-2xl">
              Choisissez le plan adapté à la taille de votre église.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-8">
            {STATIC_PLANS.map((plan) => (
              <div
                key={plan.name}
                className={cn(
                  'flex flex-col rounded-lg shadow-sm bg-zinc-900 flex-1 basis-1/3 max-w-xs',
                  plan.highlight
                    ? 'border-2 border-[#c9a227]'
                    : 'border border-zinc-700'
                )}
              >
                <div className="p-6">
                  {plan.highlight && (
                    <span className="inline-block mb-3 px-3 py-1 text-xs font-semibold rounded-full bg-[#c9a227] text-black">
                      Recommandé
                    </span>
                  )}
                  <h2 className="text-2xl font-semibold leading-6 text-white">
                    {plan.name}
                  </h2>
                  <p className="mt-8">
                    <span className="text-5xl font-extrabold text-white">
                      {plan.price}
                    </span>
                    <span className="text-base font-medium text-zinc-100 ml-1">
                      {plan.currency}/mois
                    </span>
                  </p>
                  <ul className="mt-6 space-y-2">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-zinc-300 text-sm">
                        <span className="text-[#c9a227] font-bold">✓</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant="slim"
                    type="button"
                    onClick={() => router.push('/signin/signup')}
                    className="block w-full py-2 mt-8 text-sm font-semibold text-center text-white rounded-md"
                    style={{ backgroundColor: plan.highlight ? '#c9a227' : '#1a5c38' }}
                  >
                    Commencer
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  } else {
    return (
      <section className="bg-black">
        <div className="max-w-6xl px-4 py-8 mx-auto sm:py-24 sm:px-6 lg:px-8">
          <div className="sm:flex sm:flex-col sm:align-center">
            <h1 className="text-4xl font-extrabold text-white sm:text-center sm:text-6xl">
              Nos formules
            </h1>
            <p className="max-w-2xl m-auto mt-5 text-xl text-zinc-200 sm:text-center sm:text-2xl">
              Choisissez le plan adapté à la taille de votre église.
            </p>
            <div className="relative self-center mt-6 bg-zinc-900 rounded-lg p-0.5 flex sm:mt-8 border border-zinc-800">
              {intervals.includes('month') && (
                <button
                  onClick={() => setBillingInterval('month')}
                  type="button"
                  className={`${
                    billingInterval === 'month'
                      ? 'relative w-1/2 bg-zinc-700 border-zinc-800 shadow-sm text-white'
                      : 'ml-0.5 relative w-1/2 border border-transparent text-zinc-400'
                  } rounded-md m-1 py-2 text-sm font-medium whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-opacity-50 focus:z-10 sm:w-auto sm:px-8`}
                >
                  Facturation mensuelle
                </button>
              )}
              {intervals.includes('year') && (
                <button
                  onClick={() => setBillingInterval('year')}
                  type="button"
                  className={`${
                    billingInterval === 'year'
                      ? 'relative w-1/2 bg-zinc-700 border-zinc-800 shadow-sm text-white'
                      : 'ml-0.5 relative w-1/2 border border-transparent text-zinc-400'
                  } rounded-md m-1 py-2 text-sm font-medium whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-opacity-50 focus:z-10 sm:w-auto sm:px-8`}
                >
                  Facturation annuelle
                </button>
              )}
            </div>
          </div>
          <div className="mt-12 space-y-0 sm:mt-16 flex flex-wrap justify-center gap-6 lg:max-w-4xl lg:mx-auto xl:max-w-none xl:mx-0">
            {products.map((product) => {
              const price = product?.prices?.find(
                (price) => price.interval === billingInterval
              );
              if (!price) return null;
              const priceString = new Intl.NumberFormat('fr-FR', {
                style: 'currency',
                currency: price.currency!,
                minimumFractionDigits: 0
              }).format((price?.unit_amount || 0) / 100);
              return (
                <div
                  key={product.id}
                  className={cn(
                    'flex flex-col rounded-lg shadow-sm divide-y divide-zinc-600 bg-zinc-900',
                    {
                      'border border-[#c9a227]': subscription
                        ? product.name === subscription?.prices?.products?.name
                        : product.name === 'Église Locale'
                    },
                    'flex-1',
                    'basis-1/3',
                    'max-w-xs'
                  )}
                >
                  <div className="p-6">
                    <h2 className="text-2xl font-semibold leading-6 text-white">
                      {product.name}
                    </h2>
                    <p className="mt-4 text-zinc-300">{product.description}</p>
                    <p className="mt-8">
                      <span className="text-5xl font-extrabold white">
                        {priceString}
                      </span>
                      <span className="text-base font-medium text-zinc-100">
                        /{INTERVAL_LABELS[billingInterval] ?? billingInterval}
                      </span>
                    </p>
                    <Button
                      variant="slim"
                      type="button"
                      loading={priceIdLoading === price.id}
                      onClick={() => handleStripeCheckout(price)}
                      className="block w-full py-2 mt-8 text-sm font-semibold text-center text-white rounded-md hover:bg-zinc-900"
                    >
                      {subscription ? 'Gérer' : "S'abonner"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }
}
