export interface User {
  id: string;
  name: string;
  email: string;
  telp_number: string;
  nip: string | null;
  role: string;
}

export type ProfileInput = Pick<User, 'name' | 'email' | 'telp_number'>;
