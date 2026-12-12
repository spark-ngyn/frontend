'use client';

import { useState } from 'react';
import * as z from 'zod';
import { Icons } from '@/components/icons';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from '@/components/ui/input-group';
import { useAppForm } from '@/lib/form';
import { login } from '../actions';

const schema = z.object({
  username: z.string().trim().min(1, 'Isi nama pengguna.'),
  password: z.string().min(1, 'Isi kata sandi.')
});

export function LoginForm({ next }: { next?: string }) {
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const form = useAppForm({
    defaultValues: { username: '', password: '' },
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      setError(null);
      // On success the action redirects, so only a failure comes back
      const result = await login({ ...value, next });
      if (result?.error) {
        setError(result.error);
        form.setFieldValue('password', '');
      }
    }
  });

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <FieldGroup className='gap-5'>
        {error && (
          <Alert variant='destructive' role='alert'>
            <Icons.alertCircle />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form.AppField
          name='username'
          children={(field) => (
            <field.TextField
              label='Nama pengguna'
              autoComplete='username'
              autoCapitalize='none'
              spellCheck={false}
              placeholder='Masukkan nama pengguna'
              className='h-11'
              onInput={() => setError(null)}
            />
          )}
        />

        {/* Password with a show/hide toggle: a one-off field, so raw form.Field */}
        <form.Field
          name='password'
          children={(field) => {
            const invalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={invalid}>
                <FieldLabel htmlFor={field.name}>Kata sandi</FieldLabel>
                <InputGroup className='h-11'>
                  <InputGroupInput
                    id={field.name}
                    name={field.name}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete='current-password'
                    placeholder='Masukkan kata sandi'
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      setError(null);
                      field.handleChange(e.target.value);
                    }}
                    aria-invalid={invalid}
                    aria-describedby={invalid ? `${field.name}-error` : undefined}
                  />
                  <InputGroupAddon align='inline-end'>
                    <InputGroupButton
                      size='icon-xs'
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? <Icons.eyeOff /> : <Icons.eye />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {invalid && (
                  <FieldError id={`${field.name}-error`} errors={field.state.meta.errors} />
                )}
              </Field>
            );
          }}
        />

        <form.AppForm>
          <form.SubmitButton className='bg-brand-blue-600 hover:bg-brand-blue-700 h-11 w-full text-sm font-semibold text-white active:scale-[0.98]'>
            Masuk
          </form.SubmitButton>
        </form.AppForm>
      </FieldGroup>
    </form>
  );
}
