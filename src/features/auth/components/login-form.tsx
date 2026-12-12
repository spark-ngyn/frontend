'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import * as z from 'zod';
import { Icons } from '@/components/icons';
import { Checkbox } from '@/components/ui/checkbox';
import { Spinner } from '@/components/ui/spinner';
import { useAppForm } from '@/lib/form';
import { cn } from '@/lib/utils';
import { login } from '../actions';

const schema = z.object({
  identifier: z.string().trim().min(1, 'Isi email atau NIP Anda.'),
  password: z.string().min(1, 'Isi kata sandi.'),
  remember: z.boolean()
});

/** After this many wrong tries the form pauses for LOCK_MS. */
const MAX_TRIES = 5;
const LOCK_MS = 30_000;
const clock = () => Date.now();

// Figma "Kolom isian": 48 px tall, 16 px text (no iOS zoom), blue focus ring, red when wrong
const FIELD_BOX =
  'bg-card flex h-12 items-center gap-2 rounded-[10px] border border-border-strong pr-1.5 pl-3.5 transition-[border-color,box-shadow] duration-150 ease-(--ease-out) focus-within:border-brand-blue-600 focus-within:shadow-[inset_0_0_0_0.5px_var(--brand-blue-600),0_0_0_3px_var(--brand-blue-100)]';
// 1.5 px border without a layout jump: 1 px border + 0.5 px inset shadow
const FIELD_BOX_ERROR =
  'border-status-critical shadow-[inset_0_0_0_0.5px_var(--status-critical)] focus-within:border-status-critical focus-within:shadow-[inset_0_0_0_0.5px_var(--status-critical),0_0_0_3px_var(--status-critical-bg)]';
const FIELD_INPUT =
  'text-text-primary placeholder:text-text-muted h-full min-w-0 flex-1 bg-transparent text-base leading-6 outline-none';
const LABEL = 'text-text-primary text-xs leading-4 font-semibold';
const MESSAGE = 'text-status-critical-text text-xs leading-4';

const ACTION_BUTTON =
  'flex h-[52px] w-full items-center justify-center gap-2 rounded-lg px-3.5 text-sm leading-5 font-semibold transition-[background-color,border-color,scale] duration-150 ease-(--ease-out) outline-none focus-visible:ring-3 focus-visible:ring-ring/40 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60';

export function LoginForm({ next }: { next?: string }) {
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [tries, setTries] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const locked = lockedUntil > now;

  // Tick once a second while paused, so the countdown and the button update
  useEffect(() => {
    if (!lockedUntil) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= lockedUntil) {
        setLockedUntil(0);
        setTries(0);
        setError(null);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [lockedUntil]);

  const form = useAppForm({
    defaultValues: { identifier: '', password: '', remember: false },
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      if (locked) return;
      setError(null);
      // On success the action redirects, so only a failure comes back
      const result = await login({ ...value, next });
      if (!result?.error) return;
      const used = tries + 1;
      setTries(used);
      form.setFieldValue('password', '');
      if (used >= MAX_TRIES) {
        const t = clock();
        setNow(t);
        setLockedUntil(t + LOCK_MS);
        setError('Terlalu banyak percobaan.');
      } else {
        setError(`${result.error} Sisa ${MAX_TRIES - used} kali coba.`);
      }
    }
  });

  const wait = Math.max(0, Math.ceil((lockedUntil - now) / 1000));
  const serverMessage = locked ? `${error} Coba lagi dalam ${wait} detik.` : error;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
      className='flex flex-col gap-4 lg:gap-[22px]'
    >
      <div className='flex flex-col gap-3.5 lg:gap-4'>
        <form.Field
          name='identifier'
          children={(field) => {
            const fieldError = field.state.meta.isTouched && !field.state.meta.isValid;
            const invalid = fieldError || !!error;
            return (
              <div className='flex flex-col gap-1.5'>
                <label htmlFor='identifier' className={LABEL}>
                  Email atau NIP
                </label>
                <div className={cn(FIELD_BOX, invalid && FIELD_BOX_ERROR)}>
                  <input
                    id='identifier'
                    name='identifier'
                    type='text'
                    inputMode='email'
                    autoComplete='username'
                    autoCapitalize='none'
                    autoCorrect='off'
                    spellCheck={false}
                    placeholder='nama@pln.co.id'
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      if (!locked) setError(null);
                      field.handleChange(e.target.value);
                    }}
                    aria-invalid={invalid}
                    aria-describedby={fieldError ? 'identifier-error' : undefined}
                    className={FIELD_INPUT}
                  />
                </div>
                {fieldError && (
                  <p id='identifier-error' className={MESSAGE}>
                    {String(field.state.meta.errors[0]?.message ?? '')}
                  </p>
                )}
              </div>
            );
          }}
        />

        <form.Field
          name='password'
          children={(field) => {
            const fieldError = field.state.meta.isTouched && !field.state.meta.isValid;
            const invalid = fieldError || !!error;
            const message =
              serverMessage ?? (fieldError ? field.state.meta.errors[0]?.message : null);
            return (
              <div className='flex flex-col gap-1.5'>
                <label htmlFor='password' className={LABEL}>
                  Kata sandi
                </label>
                <div className={cn(FIELD_BOX, invalid && FIELD_BOX_ERROR)}>
                  <input
                    id='password'
                    name='password'
                    type={showPassword ? 'text' : 'password'}
                    autoComplete='current-password'
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      if (!locked) setError(null);
                      field.handleChange(e.target.value);
                    }}
                    aria-invalid={invalid}
                    aria-describedby={message ? 'password-error' : undefined}
                    className={FIELD_INPUT}
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword((v) => !v)}
                    aria-pressed={showPassword}
                    className='text-brand-blue-600 hover:bg-brand-blue-50 focus-visible:ring-ring/40 flex h-9 shrink-0 items-center rounded-lg px-2 text-xs leading-4 font-semibold transition-colors duration-150 outline-none focus-visible:ring-2'
                  >
                    {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                  </button>
                </div>
                {message && (
                  <p id='password-error' role='alert' className={MESSAGE}>
                    {String(message)}
                  </p>
                )}
              </div>
            );
          }}
        />
      </div>

      <div className='flex items-center justify-between'>
        <form.Field
          name='remember'
          children={(field) => (
            <label
              htmlFor='remember'
              className='flex h-11 cursor-pointer items-center gap-2.5 select-none'
            >
              <Checkbox
                id='remember'
                aria-label='Ingat saya'
                checked={field.state.value}
                onCheckedChange={(v) => field.handleChange(v === true)}
                className='border-border-strong size-[22px] rounded-[6px] border-[1.5px] lg:size-5'
              />
              <span className='text-text-primary text-sm leading-5'>Ingat saya</span>
            </label>
          )}
        />
        <button
          type='button'
          onClick={() =>
            toast('Lupa kata sandi?', {
              description: 'Hubungi admin UP3 Surabaya Barat untuk mengatur ulang kata sandi.'
            })
          }
          className='text-brand-blue-600 hover:text-brand-blue-700 focus-visible:ring-ring/40 flex h-11 items-center rounded-md text-sm leading-5 font-semibold outline-none focus-visible:ring-2'
        >
          Lupa kata sandi?
        </button>
      </div>

      <form.Subscribe selector={(s) => s.isSubmitting}>
        {(submitting) => (
          <button
            type='submit'
            disabled={submitting || locked}
            className={cn(
              ACTION_BUTTON,
              'bg-brand-blue-600 hover:bg-brand-blue-700 text-text-on-dark'
            )}
          >
            {submitting ? <Spinner className='size-4' /> : null}
            {locked ? `Tunggu ${wait} detik` : 'Masuk'}
            {!submitting && !locked && <Icons.arrowRight className='size-4' />}
          </button>
        )}
      </form.Subscribe>

      <div className='hidden items-center gap-3 lg:flex' aria-hidden>
        <span className='bg-border-default h-px flex-1' />
        <span className='text-text-muted text-xs leading-4'>atau</span>
        <span className='bg-border-default h-px flex-1' />
      </div>

      <button
        type='button'
        onClick={() =>
          toast('SSO PLN belum tersambung', {
            description: 'Untuk sementara, masuk dengan email atau NIP dan kata sandi.'
          })
        }
        className={cn(
          ACTION_BUTTON,
          'border-border-strong bg-card text-text-primary hover:bg-bg-subtle border'
        )}
      >
        Masuk dengan SSO PLN
        <Icons.arrowRight className='size-4' />
      </button>

      <p className='text-text-secondary text-center text-xs leading-4'>
        Belum punya akses?{' '}
        <button
          type='button'
          onClick={() =>
            toast('Hubungi admin UP3', {
              description: 'Minta admin UP3 Surabaya Barat membuatkan akun SPARK Engine.'
            })
          }
          className='text-brand-blue-600 hover:text-brand-blue-700 font-semibold hover:underline'
        >
          Hubungi admin UP3
        </button>
      </p>
    </form>
  );
}
