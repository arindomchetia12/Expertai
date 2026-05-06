const Papa = require("papaparse");

const NULL_TOKENS = new Set(["", "na", "n/a", "null", "none", "-", "nan"]);

function isNullToken(v) {
    if (v === null || v === undefined) return true;
    return NULL_TOKENS.has(String(v).trim().toLowerCase());
}

function tryParseNumber(v) {
    if (v === null || v === undefined || v === "") return null;
    const s = String(v).replace(/,/g, "").trim();
    if (s === "") return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
}

function tryParseDate(v) {
    if (v === null || v === undefined || v === "") return null;
    const s = String(v).trim();
    const iso = Date.parse(s);
    if (!Number.isNaN(iso)) return new Date(iso).toISOString();

    const m1 = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
    if (m1) {
        let [_, a, b, y] = m1;
        if (y.length === 2) y = "20" + y;
        const mm = Number(a);
        const dd = Number(b);
        if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
            const d = new Date(`${y}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`);
            if (!Number.isNaN(d.getTime())) return d.toISOString();
        }
    }
    return null;
}

function inferColumnType(values) {
    const nonNull = values.filter((v) => !isNullToken(v));
    if (nonNull.length === 0) return "text";

    const numericHits = nonNull.filter((v) => tryParseNumber(v) !== null).length;
    if (numericHits / nonNull.length >= 0.8) return "numeric";

    const dateHits = nonNull.filter((v) => tryParseDate(v) !== null).length;
    if (dateHits / nonNull.length >= 0.8) return "date";

    const unique = new Set(nonNull.map((v) => String(v).trim()));
    const cardinalityCap = Math.max(10, Math.floor(values.length * 0.05));
    if (unique.size <= cardinalityCap) return "categorical";

    return "text";
}

function normalizeHeader(h) {
    return String(h).trim().replace(/\s+/g, " ");
}

function cleanCSV(rawText, originalName) {
    const parsed = Papa.parse(rawText, {
        header: true,
        skipEmptyLines: true,
    });

    const rawRows = parsed.data;
    const rawHeaders = (parsed.meta.fields || []).map((h, i) => {
        const norm = normalizeHeader(h);
        return norm || `Column ${i + 1}`;
    });

    let trimmed = 0;
    let nullsCoalesced = 0;

    // Trim every cell, normalize keys
    const trimmedRows = rawRows.map((row) => {
        const out = {};
        for (const h of rawHeaders) {
            const original = row[h] ?? row[h?.trim()] ?? "";
            const before = original == null ? "" : String(original);
            const after = before.trim();
            if (before !== after) trimmed++;
            out[h] = after;
        }
        return out;
    });

    // Deduplicate
    const seen = new Set();
    const dedupedRows = [];
    for (const row of trimmedRows) {
        const key = JSON.stringify(row);
        if (!seen.has(key)) {
            seen.add(key);
            dedupedRows.push(row);
        }
    }
    const duplicatesRemoved = trimmedRows.length - dedupedRows.length;

    // Per-column type inference
    const columns = rawHeaders.map((h) => {
        const values = dedupedRows.map((r) => r[h]);
        return { name: h, type: inferColumnType(values) };
    });

    // Convert values to inferred types
    const cleanRows = dedupedRows.map((row) => {
        const out = {};
        for (const col of columns) {
            const raw = row[col.name];
            if (isNullToken(raw)) {
                out[col.name] = null;
                nullsCoalesced++;
                continue;
            }
            if (col.type === "numeric") {
                const n = tryParseNumber(raw);
                out[col.name] = n;
                if (n === null) nullsCoalesced++;
            } else if (col.type === "date") {
                const d = tryParseDate(raw);
                out[col.name] = d;
                if (d === null) nullsCoalesced++;
            } else {
                out[col.name] = String(raw).trim();
            }
        }
        return out;
    });

    const conversions = columns.filter((c) => c.type === "numeric" || c.type === "date").length;

    let windStats = null;
    const windCol = columns.find(c => {
        if (c.type !== "numeric") return false;
        const n = c.name.toLowerCase();
        return (n.includes("wind") && n.includes("speed")) || n === "speed" || n === "wind speed";
    });
    if (windCol) {
        const vals = cleanRows.map(r => r[windCol.name]).filter(v => typeof v === "number");
        if (vals.length > 0) {
            const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
            const variance = vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / vals.length;
            const std = Math.sqrt(variance);
            const skewSum = vals.reduce((a, b) => a + Math.pow(b - mean, 3), 0) / vals.length;
            const skewness = std > 0 ? skewSum / Math.pow(std, 3) : 0;
            
            const bins = [0, 2, 4, 6, 8, 10, 12, 20];
            const labels = ["0-2", "2-4", "4-6", "6-8", "8-10", "10-12", "12-20"];
            const frequencies = new Array(labels.length).fill(0);
            
            for (let v of vals) {
                for (let i = 0; i < bins.length - 1; i++) {
                    if (v >= bins[i] && v < bins[i + 1]) {
                        frequencies[i]++;
                        break;
                    }
                }
            }
            
            const total = vals.length;
            const distribution = labels.map((label, i) => {
                const freq = frequencies[i];
                const prob = freq / total;
                const binWidth = bins[i + 1] - bins[i];
                return {
                    bin: label,
                    frequency: freq,
                    timeDistribution: Number((prob * 100).toFixed(4)),
                    pdf: Number((prob / binWidth).toFixed(6))
                };
            });

            const timeSeries = vals.map((v, i) => ({ time: i + 1, speed: v })).filter((_, i) => i % 10 === 0);

            windStats = {
                column: windCol.name,
                mean: Number(mean.toFixed(2)),
                std: Number(std.toFixed(2)),
                skewness: Number(skewness.toFixed(2)),
                distribution,
                timeSeries
            };
        }
    }

    return {
        name: originalName,
        rowCount: cleanRows.length,
        columns,
        rows: cleanRows,
        windStats,
        cleaningReport: {
            originalRowCount: rawRows.length,
            cleanedRowCount: cleanRows.length,
            trimmed,
            duplicatesRemoved,
            nullsCoalesced,
            typeConversions: conversions,
        },
    };
}

module.exports = { cleanCSV };