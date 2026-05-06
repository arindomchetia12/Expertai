import { useState } from "react";
import { uploadCSV, downloadURL, downloadXlsxURL, downloadFile } from "./api";
import UploadZone from "./components/UploadZone";
import Summary from "./components/Summary";
import ChartGrid from "./components/ChartGrid";
import DataTable from "./components/DataTable";
import WindAnalysis from "./components/WindAnalysis";

export default function App() {
    const [dataset, setDataset] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleFile = async (file) => {
        setError("");
        const isCSV = file.name.toLowerCase().endsWith(".csv");
        const isExcel = file.name.toLowerCase().match(/\.xlsx?$/);
        if (!isCSV && !isExcel) {
            setError("Please upload a .csv, .xls, or .xlsx file");
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            setError("File is larger than 10 MB");
            return;
        }
        setLoading(true);
        try {
            const data = await uploadCSV(file);
            setDataset(data);
        } catch (e) {
            setError(e.response?.data?.error || e.message);
        } finally {
            setLoading(false);
        }
    };

    const dsId = dataset?.id || dataset?._id;
    const baseName = (dataset?.name || "data").replace(/\.(csv|xlsx?)$/i, "");

    return (
        <div className="container">
            <h1>CSV Visualizer</h1>
            <p className="subtitle">
                Upload a CSV or Excel file. We clean it, infer column types, and build charts automatically.
            </p>

            {!dataset && !loading && (
                <UploadZone onFile={handleFile} error={error} />
            )}

            {loading && (
                <div className="upload-zone">
                    <h2 style={{ margin: 0 }}>Cleaning your data…</h2>
                    <p style={{ color: "#6b6b80" }}>
                        Detecting types · removing duplicates · building charts
                    </p>
                </div>
            )}

            {dataset && !loading && (
                <>
                    <div className="actions">
                        <button className="btn secondary" onClick={() => setDataset(null)}>
                            Upload another
                        </button>
                        <button
                            className="btn"
                            onClick={() => downloadFile(downloadURL(dsId), `${baseName}.csv`)}
                        >
                            ⬇ Download CSV
                        </button>
                        <button
                            className="btn"
                            onClick={() => downloadFile(downloadXlsxURL(dsId), `${baseName}.xlsx`)}
                        >
                            ⬇ Download XLSX
                        </button>
                    </div>
                    <Summary dataset={dataset} />
                    {dataset.windStats && <WindAnalysis windStats={dataset.windStats} datasetId={dsId} baseName={baseName} />}
                    <ChartGrid charts={dataset.charts} />
                    <DataTable columns={dataset.columns} rows={dataset.rows} />
                </>
            )}
        </div>
    );
}