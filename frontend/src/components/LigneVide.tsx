type Props = {
  colonnes: number;
  message: string;
  onReinitialiser?: () => void;
};

export function LigneVide({ colonnes, message, onReinitialiser }: Props) {
  return (
    <tr className="ligne-vide">
      <td colSpan={colonnes}>
        {message}
        {onReinitialiser && (
          <button type="button" className="lien" onClick={onReinitialiser}>
            Réinitialiser les filtres
          </button>
        )}
      </td>
    </tr>
  );
}
