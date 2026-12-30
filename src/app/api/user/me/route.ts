import { getMe, updateMe } from '@/features/user/api/data';
import { respond } from '@/lib/backend';

export const GET = () => respond(getMe);
// The backend validates the body
export const PUT = (req: Request) => respond(async () => updateMe(await req.json()));
