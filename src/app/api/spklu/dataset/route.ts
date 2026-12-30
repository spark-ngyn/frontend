import { getDataset } from '@/features/spklu/api/data';
import { respond } from '@/lib/backend';

export const GET = () => respond(getDataset);
