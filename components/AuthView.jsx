'use client';
// Sign in / Sign up (demo auth stored in localStorage)
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from './Icon';
import { useI18n } from './I18nProvider';
import { useToast } from './ToastProvider';
import { isValidEmail } from '@/lib/mock';
import { signIn, signUp } from '@/lib/store';

export default function AuthView({ mode = 'signin' }) {
  const isSignup = mode === 'signup';
  const { t, href } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');

  const onSubmit = (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim();
    if (!isValidEmail(cleanEmail) || pass.length < 6) {
      setError(t('auth.error'));
      return;
    }
    const res = isSignup ? signUp(name, cleanEmail, pass) : signIn(cleanEmail, pass);
    if (!res.ok) {
      setError(t(res.error === 'exists' ? 'auth.exists' : res.error === 'notFound' ? 'auth.notFound' : 'auth.wrong'));
      return;
    }
    toast(t('auth.signedIn'), 'ok');
    router.push(href('/account'));
  };

  return (
    <section className="auth-section">
      <div className="container">
        <div className="auth-card">
          <span className="feature-icon" style={{ marginBottom: 0 }}><Icon name={isSignup ? 'user' : 'key'} size={22} /></span>
          <h1>{t(isSignup ? 'auth.signupTitle' : 'auth.signinTitle')}</h1>
          <p className="page-sub">{t(isSignup ? 'auth.signupSub' : 'auth.signinSub')}</p>
          <form id="auth-form" noValidate onSubmit={onSubmit}>
            {isSignup && (
              <div className="field">
                <label htmlFor="auth-name">{t('auth.name')}</label>
                <input className="input" id="auth-name" autoComplete="name" placeholder="Alex Morgan" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            )}
            <div className="field" style={isSignup ? { marginTop: 16 } : undefined}>
              <label htmlFor="auth-email">{t('auth.email')}</label>
              <input className="input" id="auth-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="auth-pass">{t('auth.password')}</label>
              <input
                className="input"
                id="auth-pass"
                type="password"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                placeholder="••••••••"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
              />
            </div>
            <div className={`form-error${error ? ' show' : ''}`} id="auth-error" role="alert">{error}</div>
            <button className="btn btn-primary btn-lg btn-block" type="submit" style={{ marginTop: 20 }}>{t(isSignup ? 'auth.signupBtn' : 'auth.signinBtn')}</button>
          </form>
          <p className="auth-alt">
            {t(isSignup ? 'auth.haveAccount' : 'auth.noAccount')}{' '}
            <Link href={href(isSignup ? '/login' : '/signup')}>{t(isSignup ? 'auth.signinBtn' : 'auth.create')}</Link>
          </p>
          <p className="auth-demo">{t('auth.demoNote')}</p>
        </div>
      </div>
    </section>
  );
}
