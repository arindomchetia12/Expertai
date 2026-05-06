import { useMemo, useState } from "react";

const PAGE_SIZE = 25;

function formatCell(value, type) {
    if (value == null) return { text: "—", className: "null" };
    if (type === "numeric") return { text: String(value), className: "num" };
    if (type === "date") return { text: new Date(value).toLocaleDateString(), className: "" };
    return { text: String(value), className: "" };
}

export default function DataTable({ columns, rows }) {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(0);

    const filtered = useMemo(() => {
        if (!search) return rows;
        const q = search.toLowerCase();
        return rows.filter((r) =>
            columns.some((c) => String(r[c.name] ?? "").toLowerCase().includes(q))
        );
    }, [rows, columns, search]);

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const safePage = Math.min(page, pageCount - 1);
    const visible = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

    return (
        <div className="table-wrap">
            <div className="table-toolbar">
                <input
                    type="search"
                    placeholder="Search rows…"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(0);
                    }}
                />
                <span style={{ color: "#6b6b80", fontSize: 13 }}>
                    {filtered.length} rows
                </span>
            </div>
            <div style={{ maxHeight: 480, overflow: "auto" }}>
                <table>
                    <thead>
                        <tr>
                            {columns.map((c) => (
                                <th key={c.name}>
                                    {c.name}
                                    <span className="type-badge">{c.type}</span>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {visible.map((row, i) => (
                            <tr key={i}>
                                {columns.map((c) => {
                                    const { text, className } = formatCell(row[c.name], c.type);
                                    return (
                                        <td key={c.name} className={className}>
                                            {text}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="pagination">
                <button
                    className="btn secondary"
                    disabled={safePage === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                    Previous
                </button>
                <span style={{ fontSize: 13, color: "#6b6b80" }}>
                    Page {safePage + 1} of {pageCount}
                </span>
                <button
                    className="btn secondary"
                    disabled={safePage >= pageCount - 1}
                    onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                >
                    Next
                </button>
            </div>
        </div>
    );
}