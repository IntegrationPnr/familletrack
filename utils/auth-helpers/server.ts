'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getURL, getErrorRedirect, getStatusRedirect } from 'utils/helpers';
import { getAuthTypes } from 'utils/auth-helpers/settings';

function isValidEmail(email: string) {
  var regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
  return regex.test(email);
}

export async function redirectToPath(path: string) {
  return redirect(path);
}

export async function SignOut(formData: FormData) {
  const pathName = String(formData.get('pathName')).trim();

  const supabase = createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    return getErrorRedirect(
      pathName,
      'Une erreur est survenue.',
      'La déconnexion a échoué.'
    );
  }

  return '/signin';
}

export async function signInWithEmail(formData: FormData) {
  const cookieStore = cookies();
  const callbackURL = getURL('/auth/callback');

  const email = String(formData.get('email')).trim();
  let redirectPath: string;

  if (!isValidEmail(email)) {
    redirectPath = getErrorRedirect(
      '/signin/email_signin',
      'Adresse e-mail invalide.',
      'Veuillez réessayer.'
    );
  }

  const supabase = createClient();
  let options = {
    emailRedirectTo: callbackURL,
    shouldCreateUser: true
  };

  // If allowPassword is false, do not create a new user
  const { allowPassword } = getAuthTypes();
  if (allowPassword) options.shouldCreateUser = false;
  const { data, error } = await supabase.auth.signInWithOtp({
    email,
    options: options
  });

  if (error) {
    redirectPath = getErrorRedirect(
      '/signin/email_signin',
      'Connexion impossible.',
      error.message
    );
  } else if (data) {
    cookieStore.set('preferredSignInView', 'email_signin', { path: '/' });
    redirectPath = getStatusRedirect(
      '/signin/email_signin',
      'Succès !',
      'Vérifiez votre boîte e-mail pour le lien magique. Vous pouvez fermer cet onglet.',
      true
    );
  } else {
    redirectPath = getErrorRedirect(
      '/signin/email_signin',
      'Une erreur est survenue.',
      'Connexion impossible.'
    );
  }

  return redirectPath;
}

export async function requestPasswordUpdate(formData: FormData) {
  const callbackURL = getURL('/auth/reset_password');

  // Get form data
  const email = String(formData.get('email')).trim();
  let redirectPath: string;

  if (!isValidEmail(email)) {
    redirectPath = getErrorRedirect(
      '/signin/forgot_password',
      'Adresse e-mail invalide.',
      'Veuillez réessayer.'
    );
  }

  const supabase = createClient();

  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: callbackURL
  });

  if (error) {
    redirectPath = getErrorRedirect(
      '/signin/forgot_password',
      error.message,
      'Veuillez réessayer.'
    );
  } else if (data) {
    redirectPath = getStatusRedirect(
      '/signin/forgot_password',
      'Succès !',
      'Vérifiez votre e-mail pour le lien de réinitialisation. Vous pouvez fermer cet onglet.',
      true
    );
  } else {
    redirectPath = getErrorRedirect(
      '/signin/forgot_password',
      'Une erreur est survenue.',
      "L'e-mail de réinitialisation n'a pas pu être envoyé."
    );
  }

  return redirectPath;
}

export async function signInWithPassword(formData: FormData) {
  const cookieStore = cookies();
  const email = String(formData.get('email')).trim();
  const password = String(formData.get('password')).trim();
  let redirectPath: string;

  const supabase = createClient();
  const { error, data } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    redirectPath = getErrorRedirect(
      '/signin/password_signin',
      'Connexion échouée.',
      error.message
    );
  } else if (data.user) {
    cookieStore.set('preferredSignInView', 'password_signin', { path: '/' });
    redirectPath = getStatusRedirect('/', 'Succès !', 'Vous êtes maintenant connecté.');
  } else {
    redirectPath = getErrorRedirect(
      '/signin/password_signin',
      'Une erreur est survenue.',
      'Connexion impossible.'
    );
  }

  return redirectPath;
}

export async function signUp(formData: FormData) {
  const callbackURL = getURL('/auth/callback');

  const email = String(formData.get('email')).trim();
  const password = String(formData.get('password')).trim();
  let redirectPath: string;

  if (!isValidEmail(email)) {
    redirectPath = getErrorRedirect(
      '/signin/signup',
      'Adresse e-mail invalide.',
      'Veuillez réessayer.'
    );
  }

  const supabase = createClient();
  const { error, data } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: callbackURL
    }
  });

  if (error) {
    redirectPath = getErrorRedirect(
      '/signin/signup',
      'Inscription échouée.',
      error.message
    );
  } else if (data.session) {
    redirectPath = getStatusRedirect('/', 'Succès !', 'Vous êtes maintenant connecté.');
  } else if (
    data.user &&
    data.user.identities &&
    data.user.identities.length == 0
  ) {
    redirectPath = getErrorRedirect(
      '/signin/signup',
      'Inscription échouée.',
      'Un compte existe déjà avec cette adresse e-mail. Essayez de réinitialiser votre mot de passe.'
    );
  } else if (data.user) {
    redirectPath = getStatusRedirect(
      '/',
      'Succès !',
      'Vérifiez votre e-mail pour le lien de confirmation. Vous pouvez fermer cet onglet.'
    );
  } else {
    redirectPath = getErrorRedirect(
      '/signin/signup',
      'Une erreur est survenue.',
      'Inscription impossible.'
    );
  }

  return redirectPath;
}

export async function updatePassword(formData: FormData) {
  const password = String(formData.get('password')).trim();
  const passwordConfirm = String(formData.get('passwordConfirm')).trim();
  let redirectPath: string;

  // Check that the password and confirmation match
  if (password !== passwordConfirm) {
    redirectPath = getErrorRedirect(
      '/signin/update_password',
      'Impossible de mettre à jour le mot de passe.',
      'Les mots de passe ne correspondent pas.'
    );
  }

  const supabase = createClient();
  const { error, data } = await supabase.auth.updateUser({
    password
  });

  if (error) {
    redirectPath = getErrorRedirect(
      '/signin/update_password',
      'Impossible de mettre à jour le mot de passe.',
      error.message
    );
  } else if (data.user) {
    redirectPath = getStatusRedirect(
      '/',
      'Succès !',
      'Votre mot de passe a été mis à jour.'
    );
  } else {
    redirectPath = getErrorRedirect(
      '/signin/update_password',
      'Une erreur est survenue.',
      'Impossible de mettre à jour le mot de passe.'
    );
  }

  return redirectPath;
}

export async function updateEmail(formData: FormData) {
  // Get form data
  const newEmail = String(formData.get('newEmail')).trim();

  // Check that the email is valid
  if (!isValidEmail(newEmail)) {
    return getErrorRedirect(
      '/account',
      "Impossible de mettre à jour l'e-mail.",
      'Adresse e-mail invalide.'
    );
  }

  const supabase = createClient();

  const callbackUrl = getURL(
    getStatusRedirect('/account', 'Succès !', `Votre e-mail a été mis à jour.`)
  );

  const { error } = await supabase.auth.updateUser(
    { email: newEmail },
    {
      emailRedirectTo: callbackUrl
    }
  );

  if (error) {
    return getErrorRedirect(
      '/account',
      "Impossible de mettre à jour l'e-mail.",
      error.message
    );
  } else {
    return getStatusRedirect(
      '/account',
      'E-mails de confirmation envoyés.',
      `Vous devez confirmer la modification en cliquant sur les liens envoyés aux deux adresses e-mail.`
    );
  }
}

export async function updateName(formData: FormData) {
  // Get form data
  const fullName = String(formData.get('fullName')).trim();

  const supabase = createClient();
  const { error, data } = await supabase.auth.updateUser({
    data: { full_name: fullName }
  });

  if (error) {
    return getErrorRedirect(
      '/account',
      'Impossible de mettre à jour le nom.',
      error.message
    );
  } else if (data.user) {
    return getStatusRedirect(
      '/account',
      'Succès !',
      'Votre nom a été mis à jour.'
    );
  } else {
    return getErrorRedirect(
      '/account',
      'Une erreur est survenue.',
      'Impossible de mettre à jour le nom.'
    );
  }
}
