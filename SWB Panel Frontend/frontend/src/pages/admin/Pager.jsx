import { useState } from "react";

export function usePaged(list, size = 5) {
    const [page, setPage] = useState(1);
    const pages = Math.max(1, Math.ceil(list.length / size));
    const current = Math.min(page, pages);
    const start = (current - 1) * size;
    return { page: current, setPage, pages, start, items: list.slice(start, start + size) };
}

export default function Pager({ paged, total, label }) {
    const { page, pages, start, items, setPage } = paged;
    const from = total === 0 ? 0 : start + 1;
    const to = start + items.length;

    return (
        <div className="emp-footer">
            <span className="emp-footer-info">Showing {from}-{to} of {total} {label}</span>

            <div className="emp-pagination">
                <button className="emp-page-btn" disabled={page === 1} onClick={() => setPage(page - 1)}>
                    Previous
                </button>

                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                    <button key={n} className={`emp-page-btn ${page === n ? "active" : ""}`} onClick={() => setPage(n)}>
                        {n}
                    </button>
                ))}

                <button className="emp-page-btn" disabled={page === pages} onClick={() => setPage(page + 1)}>
                    Next
                </button>
            </div>
        </div>
    );
}