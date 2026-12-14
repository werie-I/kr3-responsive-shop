// Функция 7. Переключение страниц каталога.
export default function Pagination({ count, page, setPage }) {
  const totalPages = Math.max(1, Math.ceil(count / 6));

  return (
    <nav className="kr5-pagination" aria-label="Страницы каталога">
      <button disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
        ← Назад
      </button>
      <span>Страница {page} из {totalPages}</span>
      <button disabled={page >= totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))}>
        Далее →
      </button>
    </nav>
  );
}
