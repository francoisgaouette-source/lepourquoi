-- Mes données (Loi 25, compétence etabli-reglages, 6 décembre 2026) : tout ce que Le Pourquoi garde de la personne connectée, en un jsonb.
-- Appelée par les Réglages de l'app (reglages.js, bouton « Télécharger mes données ») et par compte.letabli.ai, avec le jeton du compte commun.
-- Seulement les lignes de la personne connectée (ou de son foyer / ses groupes, là où l'app les partage); jamais un jeton, une clé ou un secret.
-- Le Pourquoi ne garde rien au nom de la personne : les fiches sont communes et le carnet reste sur l'appareil.
create or replace function public.mes_donnees(p_app text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  s text := nullif(auth.jwt() ->> 'sub', '');

begin
  if s is null then raise exception 'non_connecte' using errcode = '42501'; end if;
  return jsonb_build_object('note', 'Le Pourquoi ne garde aucune donnée à ton nom : les fiches sont communes à tous et ton carnet de découvertes reste sur ton appareil.');
end $$;
revoke all on function public.mes_donnees(text) from public, anon;
grant execute on function public.mes_donnees(text) to authenticated;
