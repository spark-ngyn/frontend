'use client';

import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as z from 'zod';
import { FieldGroup } from '@/components/ui/field';
import { userMutations, userQueries } from '@/features/user/api/queries';
import type { ProfileInput } from '@/features/user/api/types';
import { useAppForm } from '@/lib/form';
import { SettingsFormActions } from './settings-form-actions';
import { SettingsSection } from './settings-section';

// Same limits as the backend (modules/user/dto)
const profileSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 huruf.').max(100, 'Nama maksimal 100 huruf.'),
  email: z.email('Isi alamat email yang benar.'),
  telp_number: z.union([
    z.literal(''),
    z.string().regex(/^\+?\d{8,19}$/, 'Isi nomor telepon 8–19 angka, tanpa spasi.')
  ])
});

export function ProfileSettings() {
  const queryClient = useQueryClient();
  const { data: me } = useSuspenseQuery(userQueries.me());
  const { mutateAsync } = useMutation({
    ...userMutations.updateMe(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: userQueries.me().queryKey })
  });

  const defaultValues: ProfileInput = {
    name: me.name,
    email: me.email,
    telp_number: me.telp_number
  };
  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: profileSchema },
    onSubmit: async ({ value, formApi }) => {
      try {
        const saved = await mutateAsync(value);
        formApi.reset({ name: saved.name, email: saved.email, telp_number: saved.telp_number });
        toast.success('Profil diperbarui');
      } catch {
        toast.error('Profil gagal disimpan', {
          description: 'Email mungkin sudah dipakai akun lain. Periksa lalu coba lagi.'
        });
      }
    }
  });

  return (
    <SettingsSection title='Profil' description='Data akun yang dipakai untuk masuk dan dihubungi.'>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.AppField
            name='name'
            children={(field) => <field.TextField label='Nama' required autoComplete='name' />}
          />
          <form.AppField
            name='email'
            children={(field) => (
              <field.TextField
                label='Email'
                type='email'
                required
                autoComplete='email'
                description='Dipakai untuk masuk ke SPARK Engine.'
              />
            )}
          />
          <form.AppField
            name='telp_number'
            children={(field) => (
              <field.TextField label='Nomor telepon' type='tel' autoComplete='tel' />
            )}
          />
          <form.AppForm>
            <SettingsFormActions label='Simpan profil' />
          </form.AppForm>
        </FieldGroup>
      </form>
    </SettingsSection>
  );
}
