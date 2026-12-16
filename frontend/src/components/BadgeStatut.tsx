import { aideStatut, libelleStatut } from './statuts';

export function BadgeStatut({ code }: { code: string }) {
  return (
    <span className={`badge st-${code}`} title={aideStatut(code)}>
      {libelleStatut(code)}
    </span>
  );
}
