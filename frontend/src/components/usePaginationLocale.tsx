import { useState } from 'react';
import { Pagination } from './Pagination';

export function usePaginationLocale<T>(elements: T[], parPage = 10) {
  const [page, setPage] = useState(1);
  const pages = Math.ceil(elements.length / parPage);
  const pageAffichee = Math.min(page, Math.max(1, pages));

  return {
    elements: elements.slice((pageAffichee - 1) * parPage, pageAffichee * parPage),
    navigation: (
      <Pagination
        page={pageAffichee}
        pages={pages}
        total={elements.length}
        parPage={parPage}
        onPage={setPage}
      />
    ),
    page: pageAffichee,
    setPage,
  };
}
