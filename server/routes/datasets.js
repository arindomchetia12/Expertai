const express = require("express");
const multer = require("multer");
const Papa = require("papaparse");
const zlib = require("zlib");
const xlsx = require("xlsx");
const Dataset = require("../models/Dataset");
const { cleanCSV } = require("../lib/cleaner");
const { buildCharts } = require("../lib/chartInference");

function getRows(doc) {
    if (!doc.rows) return [];
    if (Array.isArray(doc.rows)) return doc.rows;
    const buf = Buffer.isBuffer(doc.rows) ? doc.rows : doc.rows.buffer;
    if (buf) return JSON.parse(zlib.gunzipSync(buf));
    return doc.rows;
}

const router = express.Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

router.post("/upload", upload.single("file"), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: "No file uploaded" });
        const isExcel = req.file.originalname.toLowerCase().match(/\.xlsx?$/);
        const isCSV = req.file.originalname.toLowerCase().endsWith(".csv");

        if (!isCSV && !isExcel) {
            return res.status(400).json({ error: "File must be a .csv, .xls, or .xlsx" });
        }

        let text;
        if (isExcel) {
            const workbook = xlsx.read(req.file.buffer, { type: "buffer" });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];

            // Detect the real header row by scanning for recognizable keywords
            const range = xlsx.utils.decode_range(sheet["!ref"] || "A1");
            let headerRow = 0;
            const keywords = ["wind speed", "sl. no", "sl.no", "speed", "direction", "velocity"];
            for (let r = range.s.r; r <= Math.min(range.e.r, 20); r++) {
                let rowText = "";
                for (let c = range.s.c; c <= range.e.c; c++) {
                    const cell = sheet[xlsx.utils.encode_cell({ r, c })];
                    if (cell && cell.v != null) rowText += " " + String(cell.v).toLowerCase();
                }
                if (keywords.some(kw => rowText.includes(kw))) {
                    headerRow = r;
                    break;
                }
            }

            // Re-create a sub-range starting from the detected header row
            if (headerRow > 0) {
                const newRange = { s: { r: headerRow, c: range.s.c }, e: range.e };
                sheet["!ref"] = xlsx.utils.encode_range(newRange);
            }
            text = xlsx.utils.sheet_to_csv(sheet);
            console.log("[upload] Detected header row:", headerRow, "| CSV preview:", text.substring(0, 300));
        } else {
            text = req.file.buffer.toString("utf-8");
        }
        const cleaned = cleanCSV(text, req.file.originalname);
        console.log("[upload] Columns detected:", cleaned.columns.map(c => `${c.name} (${c.type})`));
        console.log("[upload] windStats:", cleaned.windStats ? `FOUND - mean=${cleaned.windStats.mean}, std=${cleaned.windStats.std}` : "NOT FOUND");
        const charts = buildCharts(cleaned.columns, cleaned.rows);

        const compressedRows = zlib.gzipSync(JSON.stringify(cleaned.rows));
        const doc = await Dataset.create({ ...cleaned, rows: compressedRows, charts });
        res.json({ id: doc._id, ...cleaned, charts });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.get("/", async (_req, res) => {
    const list = await Dataset.find()
        .sort({ createdAt: -1 })
        .limit(20)
        .select("name rowCount createdAt");
    res.json(list);
});

router.get("/:id", async (req, res) => {
    const doc = await Dataset.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ error: "Not found" });
    
    // Decompress rows if needed
    doc.rows = getRows(doc);
    res.json(doc);
});

router.get("/:id/download", async (req, res) => {
    const doc = await Dataset.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ error: "Not found" });
    
    // Decompress rows if needed
    const rows = getRows(doc);
    const csv = Papa.unparse(rows);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
        "Content-Disposition",
        `attachment; filename="cleaned-${doc.name}"`
    );
    res.send(csv);
});

router.get("/:id/download-xlsx", async (req, res) => {
    const doc = await Dataset.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ error: "Not found" });
    
    const rows = getRows(doc);
    const worksheet = xlsx.utils.json_to_sheet(rows);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, "Cleaned Data");
    
    const buffer = xlsx.write(workbook, { type: "buffer", bookType: "xlsx" });
    
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    const filename = doc.name.replace(/\.(csv|xlsx)$/i, "");
    res.setHeader(
        "Content-Disposition",
        `attachment; filename="cleaned-${filename}.xlsx"`
    );
    res.send(buffer);
});

router.get("/:id/download-wind-report", async (req, res) => {
    const doc = await Dataset.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ error: "Not found" });

    const ws = doc.windStats;
    if (!ws) return res.status(400).json({ error: "No wind analysis data available for this dataset" });

    const workbook = xlsx.utils.book_new();

    // ── Sheet 1: Summary ──
    const totalObs = ws.distribution.reduce((s, d) => s + d.frequency, 0);
    const skewType = ws.skewness > 0 ? "right-skewed" : "left-skewed";
    const summaryData = [
        ["Wind Speed Analysis Report"],
        [],
        ["Q(a) Mean Wind Speed"],
        ["Mean Wind Speed (m/s)", ws.mean],
        ["Total Observations", totalObs],
        ["Formula", "Mean = Σ(Xi) / N"],
        [],
        ["Q(b) Standard Deviation"],
        ["Standard Deviation (m/s)", ws.std],
        ["Formula", "σ = √[ Σ(Xi − μ)² / N ]"],
        [],
        ["Additional Statistics"],
        ["Skewness", ws.skewness],
        ["Distribution Type", skewType],
        ["Column Analysed", ws.column],
        [],
        ["Q(f) Comment on Distribution"],
        [`The PDF reveals a ${skewType} distribution (Skewness: ${ws.skewness}).`],
        ["This asymmetric shape is characteristic of wind speed data,"],
        ["which often models closely to a Weibull distribution."],
        ["Lower-to-medium wind speeds occur frequently, while extreme"],
        ["high wind speeds are rare but pull the mean upwards."],
    ];
    const summarySheet = xlsx.utils.aoa_to_sheet(summaryData);
    summarySheet["!cols"] = [{ wch: 35 }, { wch: 20 }];
    xlsx.utils.book_append_sheet(workbook, summarySheet, "Summary (a,b,f)");

    // ── Sheet 2: Time Series (c) ──
    const timeHeaders = [["Observation No.", "Wind Speed (m/s)"]];
    const timeRows = (ws.timeSeries || []).map(d => [d.time, d.speed]);
    const timeSheet = xlsx.utils.aoa_to_sheet([...timeHeaders, ...timeRows]);
    timeSheet["!cols"] = [{ wch: 18 }, { wch: 20 }];
    xlsx.utils.book_append_sheet(workbook, timeSheet, "Time Series (c)");

    // ── Sheet 3: Frequency Distribution (d) ──
    const freqHeaders = [["Speed Interval (m/s)", "Frequency (Count)", "Time Distribution (%)"]];
    const freqRows = ws.distribution.map(d => [d.bin, d.frequency, d.timeDistribution]);
    freqRows.push(["Total", totalObs, 100]);
    const freqSheet = xlsx.utils.aoa_to_sheet([...freqHeaders, ...freqRows]);
    freqSheet["!cols"] = [{ wch: 22 }, { wch: 20 }, { wch: 22 }];
    xlsx.utils.book_append_sheet(workbook, freqSheet, "Frequency Dist (d)");

    // ── Sheet 4: PDF (e) ──
    const bins = [0, 2, 4, 6, 8, 10, 12, 20];
    const pdfHeaders = [["Speed Interval (m/s)", "Frequency", "Probability", "Bin Width", "PDF Value"]];
    const pdfRows = ws.distribution.map((d, i) => {
        const prob = d.frequency / totalObs;
        const binWidth = bins[i + 1] - bins[i];
        return [d.bin, d.frequency, Number(prob.toFixed(6)), binWidth, d.pdf];
    });
    const areaCheck = ws.distribution.reduce((s, d, i) => s + d.pdf * (bins[i + 1] - bins[i]), 0);
    pdfRows.push([]);
    pdfRows.push(["Verification: Σ(PDF × Bin Width)", "", "", "", Number(areaCheck.toFixed(4))]);
    const pdfSheet = xlsx.utils.aoa_to_sheet([...pdfHeaders, ...pdfRows]);
    pdfSheet["!cols"] = [{ wch: 22 }, { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 14 }];
    xlsx.utils.book_append_sheet(workbook, pdfSheet, "PDF (e)");

    const buffer = xlsx.write(workbook, { type: "buffer", bookType: "xlsx" });

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    const filename = doc.name.replace(/\.(csv|xlsx?)$/i, "");
    res.setHeader(
        "Content-Disposition",
        `attachment; filename="Wind_Analysis_Report_${filename}.xlsx"`
    );
    res.send(buffer);
});

module.exports = router;