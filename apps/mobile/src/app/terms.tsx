import { LegalDocument } from '@/components/LegalDocument';
import { TERMS_SECTIONS } from '@/data/legal';

export default function TermsScreen() {
  return <LegalDocument kicker="Legal" title="Terms of Service" sections={TERMS_SECTIONS} />;
}
