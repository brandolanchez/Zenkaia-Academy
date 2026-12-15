import DisparoBoard, { type Prospect } from './DisparoBoard';
import rawProspects from './prospects.json';

export const dynamic = 'force-dynamic';

export default function DisparoPage() {
  const prospects = rawProspects as Prospect[];
  return <DisparoBoard prospects={prospects} />;
}
