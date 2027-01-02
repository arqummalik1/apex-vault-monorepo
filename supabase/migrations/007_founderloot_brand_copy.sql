-- Founderloot brand copy for existing display text.
-- Does not rename tables, functions, RLS policies, or stored identifiers.

update public.app_settings
set
  value = '"Founderloot is undergoing scheduled maintenance."'::jsonb,
  updated_at = now()
where key = 'maintenance_notice'
  and value = '"Apex Vault is undergoing scheduled maintenance."'::jsonb;

update public.perks
set invite_note = replace(invite_note, 'Apex Vault', 'Founderloot')
where invite_note like '%Apex Vault%';
