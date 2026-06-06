'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { updateName, updateEmail } from '@/utils/auth-helpers/server';
import { handleRequest } from '@/utils/auth-helpers/client';
import { CheckCircle } from 'lucide-react';

interface Props {
  nomEglise: string;
  email: string;
}

function Field({
  label,
  hint,
  children
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-300 mb-1.5">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

export default function ParametresForm({ nomEglise, email }: Props) {
  const router = useRouter();
  const [isPendingNom, startNom] = useTransition();
  const [isPendingEmail, startEmail] = useTransition();
  const [savedNom, setSavedNom] = useState(false);
  const [savedEmail, setSavedEmail] = useState(false);

  const handleNom = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startNom(async () => {
      await handleRequest(e, updateName, router);
      setSavedNom(true);
      setTimeout(() => setSavedNom(false), 3000);
    });
  };

  const handleEmail = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    startEmail(async () => {
      await handleRequest(e, updateEmail, router);
      setSavedEmail(true);
      setTimeout(() => setSavedEmail(false), 3000);
    });
  };

  const inputCls =
    'w-full px-3 py-2.5 rounded-lg bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:border-transparent text-sm';

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl divide-y divide-zinc-800">
      <div className="px-5 py-4">
        <h3 className="text-base font-semibold text-white">Informations de l'église</h3>
        <p className="text-sm text-zinc-400 mt-0.5">
          Ces informations apparaissent dans la barre latérale de votre tableau de bord.
        </p>
      </div>

      {/* Nom de l'église */}
      <form onSubmit={handleNom} className="px-5 py-5 space-y-4">
        <Field
          label="Nom de l'église"
          hint="Affiché en bas de la navigation du tableau de bord."
        >
          <input
            name="fullName"
            type="text"
            defaultValue={nomEglise}
            placeholder="Ex. : Église de la Grâce"
            maxLength={64}
            className={inputCls}
          />
        </Field>
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-600">64 caractères maximum</span>
          <button
            type="submit"
            disabled={isPendingNom}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1a5c38] text-white hover:bg-[#246b44] disabled:opacity-60 transition-colors text-sm font-medium"
          >
            {isPendingNom ? (
              <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : savedNom ? (
              <CheckCircle size={14} className="text-green-300" />
            ) : null}
            {savedNom ? 'Enregistré !' : 'Enregistrer'}
          </button>
        </div>
      </form>

      {/* Email */}
      <form onSubmit={handleEmail} className="px-5 py-5 space-y-4">
        <Field
          label="Adresse e-mail"
          hint="Un e-mail de confirmation sera envoyé aux deux adresses lors du changement."
        >
          <input
            name="newEmail"
            type="email"
            defaultValue={email}
            placeholder="votre@email.com"
            className={inputCls}
          />
        </Field>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPendingEmail}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1a5c38] text-white hover:bg-[#246b44] disabled:opacity-60 transition-colors text-sm font-medium"
          >
            {isPendingEmail ? (
              <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : savedEmail ? (
              <CheckCircle size={14} className="text-green-300" />
            ) : null}
            {savedEmail ? 'Envoyé !' : 'Mettre à jour l\'e-mail'}
          </button>
        </div>
      </form>
    </div>
  );
}
