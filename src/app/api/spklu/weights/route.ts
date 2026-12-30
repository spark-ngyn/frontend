import { getWeights, resetWeights, saveWeights } from '@/features/spklu/api/data';
import { respond } from '@/lib/backend';

export const GET = () => respond(getWeights);
// The backend validates the body
export const PUT = (req: Request) => respond(async () => saveWeights(await req.json()));
export const DELETE = () => respond(resetWeights);
