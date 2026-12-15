type Props = {
  page: number;
  pages: number;
  total: number;
  parPage: number;
  onPage: (page: number) => void;
};

export function Pagination({ page, pages, total, parPage, onPage }: Props) {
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
        Page {page} / {pages} · {(page - 1) * parPage + 1}–{Math.min(page * parPage, total)} sur {total}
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
