import { LegalDocument } from '@/components/LegalDocument';
import { PRIVACY_SECTIONS } from '@/data/legal';

export default function PrivacyScreen() {
  return <LegalDocument kicker="Legal" title="Privacy Policy" sections={PRIVACY_SECTIONS} />;
}
