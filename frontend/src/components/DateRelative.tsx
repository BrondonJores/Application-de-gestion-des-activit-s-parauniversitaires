import { formaterDate, formaterRelatif } from './dates';

export function DateRelative({ valeur }: { valeur: string | null }) {
  if (!valeur) {
    return <>—</>;
  }
  return (
    <time dateTime={valeur} title={formaterDate(valeur)}>
      {formaterRelatif(valeur)}
    </time>
  );
}
