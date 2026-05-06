function histogram(values, bins = 10) {
    const nums = values.filter((v) => typeof v === "number");
    if (nums.length === 0) return [];
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    if (min === max) return [{ label: String(min), count: nums.length }];
    const step = (max - min) / bins;
    const buckets = Array.from({ length: bins }, (_, i) => ({
        label: `${(min + i * step).toFixed(1)}–${(min + (i + 1) * step).toFixed(1)}`,
        count: 0,
    }));
    for (const n of nums) {
        let idx = Math.floor((n - min) / step);
        if (idx >= bins) idx = bins - 1;
        buckets[idx].count++;
    }
    return buckets;
}

function pdfBins(values) {
    const nums = values.filter((v) => typeof v === "number");
    if (nums.length === 0) return [];
    
    const bins = [0, 2, 4, 6, 8, 10, 12, 20];
    const labels = ["0–2", "2–4", "4–6", "6–8", "8–10", "10–12", "12–20"];
    const binWidths = [2, 2, 2, 2, 2, 2, 8];
    
    const buckets = labels.map((label, i) => ({
        label,
        count: 0,
        probability: 0,
        density: 0,
        timeDist: 0
    }));

    for (const n of nums) {
        let placed = false;
        for (let i = 0; i < bins.length - 1; i++) {
            if (n >= bins[i] && n < bins[i + 1]) {
                buckets[i].count++;
                placed = true;
                break;
            }
        }
        // Catch-all for exactly 20 or greater
        if (!placed && n >= bins[bins.length - 1]) {
            buckets[buckets.length - 1].count++;
        }
    }
    
    const total = nums.length;
    for (let i = 0; i < buckets.length; i++) {
        const b = buckets[i];
        b.probability = total ? (b.count / total) : 0;
        b.timeDist = Number((b.probability * 100).toFixed(2));
        b.density = Number((b.probability / binWidths[i]).toFixed(6));
    }
    return buckets;
}

function valueCounts(values, topN = 10) {
    const counts = new Map();
    for (const v of values) {
        if (v == null) continue;
        const key = String(v);
        counts.set(key, (counts.get(key) || 0) + 1);
    }
    return [...counts.entries()]
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, topN);
}

function meanByCategory(rows, catCol, numCol) {
    const groups = new Map();
    for (const r of rows) {
        const k = r[catCol];
        const v = r[numCol];
        if (k == null || typeof v !== "number") continue;
        if (!groups.has(k)) groups.set(k, { sum: 0, n: 0 });
        const g = groups.get(k);
        g.sum += v;
        g.n += 1;
    }
    return [...groups.entries()].map(([label, g]) => ({
        label: String(label),
        value: g.n ? g.sum / g.n : 0,
    }));
}

function timeSeries(rows, dateCol, numCol) {
    const points = rows
        .filter((r) => r[dateCol] && typeof r[numCol] === "number")
        .map((r) => ({ date: r[dateCol], value: r[numCol] }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));
    return points;
}

function buildCharts(columns, rows) {
    const charts = [];
    const numericCols = columns.filter((c) => c.type === "numeric");
    const categoricalCols = columns.filter((c) => c.type === "categorical");
    const dateCols = columns.filter((c) => c.type === "date");

    // WIND ANALYSIS OVERRIDE
    const windCol = numericCols.find(c => c.name.toLowerCase().includes("wind speed"));
    if (windCol) {
        const windBinData = pdfBins(rows.map(r => r[windCol.name]));
        
        charts.push({
            id: `wind-pdf`,
            type: "bar",
            title: `Probability Density Function (PDF)`,
            caption: `Normalized PDF using specified bins (Area ≈ 1).`,
            xKey: "label",
            yKey: "density",
            data: windBinData,
        });

        charts.push({
            id: `wind-freq`,
            type: "bar",
            title: `Time Distribution (%)`,
            caption: `Fraction of time spent in each speed range.`,
            xKey: "label",
            yKey: "timeDist",
            data: windBinData,
        });
        
        const timeCol = numericCols.find(c => c.name.toLowerCase().includes("sl") || c.name.toLowerCase().includes("index")) || { name: "Index" };
        const tsData = rows.map((r, i) => ({
            time: timeCol.name === "Index" ? i : r[timeCol.name],
            value: r[windCol.name]
        })).filter(r => typeof r.value === "number");
        
        charts.push({
            id: `wind-ts`,
            type: "line",
            title: `Wind Speed Time Series`,
            caption: `Wind speed variation over time.`,
            xKey: "time",
            yKey: "value",
            data: tsData,
        });
    }

    // Histograms for numeric columns
    for (const col of numericCols.slice(0, 3)) {
        charts.push({
            id: `hist-${col.name}`,
            type: "bar",
            title: `Distribution of ${col.name}`,
            caption: `Histogram of ${col.name} across ${rows.length} rows.`,
            xKey: "label",
            yKey: "count",
            data: histogram(rows.map((r) => r[col.name])),
        });
    }

    // Counts for categorical columns
    for (const col of categoricalCols.slice(0, 3)) {
        charts.push({
            id: `count-${col.name}`,
            type: "bar",
            title: `Top values in ${col.name}`,
            caption: `Most frequent values in ${col.name}.`,
            xKey: "label",
            yKey: "count",
            data: valueCounts(rows.map((r) => r[col.name])),
        });
    }

    // Time series for first date col + numeric cols
    if (dateCols[0]) {
        for (const num of numericCols.slice(0, 2)) {
            charts.push({
                id: `ts-${dateCols[0].name}-${num.name}`,
                type: "line",
                title: `${num.name} over ${dateCols[0].name}`,
                caption: `Trend of ${num.name} across time.`,
                xKey: "date",
                yKey: "value",
                data: timeSeries(rows, dateCols[0].name, num.name),
            });
        }
    }

    // Mean of numeric per low-cardinality categorical
    for (const cat of categoricalCols) {
        const unique = new Set(rows.map((r) => r[cat.name]).filter((v) => v != null));
        if (unique.size > 8) continue;
        for (const num of numericCols.slice(0, 1)) {
            charts.push({
                id: `mean-${cat.name}-${num.name}`,
                type: "bar",
                title: `Average ${num.name} by ${cat.name}`,
                caption: `Mean of ${num.name} grouped by ${cat.name}.`,
                xKey: "label",
                yKey: "value",
                data: meanByCategory(rows, cat.name, num.name),
            });
        }
        if (charts.filter((c) => c.id.startsWith("mean-")).length >= 2) break;
    }

    // Pie chart for first low-cardinality categorical
    const pieCol = categoricalCols.find((c) => {
        const unique = new Set(rows.map((r) => r[c.name]).filter((v) => v != null));
        return unique.size > 0 && unique.size <= 6;
    });
    if (pieCol) {
        charts.push({
            id: `pie-${pieCol.name}`,
            type: "pie",
            title: `Share of ${pieCol.name}`,
            caption: `Proportional breakdown of ${pieCol.name}.`,
            xKey: "label",
            yKey: "count",
            data: valueCounts(rows.map((r) => r[pieCol.name]), 6),
        });
    }

    return charts.slice(0, 8);
}

module.exports = { buildCharts };