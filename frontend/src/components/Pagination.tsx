type Props = {
  page: number;
  pages: number;
  total: number;
  onPage: (page: number) => void;
};

export function Pagination({ page, pages, total, onPage }: Props) {
  if (pages <= 1) {
    return (
      <p className="pagination">
        {total} résultat{total > 1 ? 's' : ''}.
      </p>
    );
  }
  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="secondaire"
        disabled={page <= 1}
        onClick={() => {
          onPage(page - 1);
          window.scrollTo({ top: 0 });
        }}
        aria-label="Page précédente"
      >
        ← Précédent
      </button>
      <span>
        Page {page} / {pages} ({total})
      </span>
      <button
        type="button"
        className="secondaire"
        disabled={page >= pages}
        onClick={() => {
          onPage(page + 1);
          window.scrollTo({ top: 0 });
        }}
        aria-label="Page suivante"
      >
        Suivant →
      </button>
    </nav>
  );
}
