import { createScenario, getScenarios } from '@/features/spklu/api/data';
import { respond } from '@/lib/backend';

export const GET = () => respond(getScenarios);
// The backend validates the body
export const POST = (req: Request) => respond(async () => createScenario(await req.json()));
