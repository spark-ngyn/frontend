import { deleteScenario } from '@/features/spklu/api/data';
import { respond } from '@/lib/backend';

export const DELETE = (_req: Request, { params }: { params: Promise<{ id: string }> }) =>
  respond(async () => deleteScenario((await params).id));
