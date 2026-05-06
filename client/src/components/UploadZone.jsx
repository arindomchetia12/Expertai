import { useState } from "react";

export default function UploadZone({ onFile, error }) {
    const [drag, setDrag] = useState(false);

    const handleFiles = (files) => {
        if (!files || files.length === 0) return;
        onFile(files[0]);
    };

    return (
        <div>
            <label
                className={`upload-zone ${drag ? "drag" : ""}`}
                onDragOver={(e) => {
                    e.preventDefault();
                    setDrag(true);
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDrag(false);
                    handleFiles(e.dataTransfer.files);
                }}
            >
                <input
                    type="file"
                    accept=".csv, .xlsx, .xls"
                    onChange={(e) => handleFiles(e.target.files)}
                />
                <h2 style={{ margin: "0 0 8px" }}>Drag & drop your CSV or Excel file</h2>
                <p style={{ margin: 0, color: "#6b6b80" }}>
                    or click to browse (max 10 MB)
                </p>
            </label>
            {error && <div className="error">{error}</div>}
        </div>
    );
}