export default function Summary({ dataset }) {
    const r = dataset.cleaningReport;
    return (
        <div className="summary">
            <div className="stat">
                <span className="label">Dataset</span>
                <span className="value">{dataset.name}</span>
            </div>
            <div className="stat">
                <span className="label">Rows</span>
                <span className="value">{dataset.rowCount}</span>
            </div>
            <div className="stat">
                <span className="label">Columns</span>
                <span className="value">{dataset.columns.length}</span>
            </div>
            <div style={{ flex: 1 }}>
                <span className="label" style={{ fontSize: 12, color: "#6b6b80", textTransform: "uppercase" }}>
                    Cleaning report
                </span>
                <div className="pills">
                    <span className="pill">{r.trimmed} trimmed</span>
                    <span className="pill">{r.duplicatesRemoved} duplicates removed</span>
                    <span className="pill">{r.nullsCoalesced} nulls coalesced</span>
                    <span className="pill">{r.typeConversions} columns typed</span>
                </div>
            </div>
            {dataset.windStats && (
                <div style={{ width: "100%", marginTop: "16px", padding: "16px", background: "rgba(108, 76, 243, 0.1)", borderRadius: "12px", border: "1px solid rgba(108, 76, 243, 0.3)" }}>
                    <h4 style={{ margin: "0 0 8px", color: "#b5a2ff", fontSize: "15px" }}>Wind Analysis Findings: {dataset.windStats.column}</h4>
                    <p style={{ margin: "4px 0", fontSize: "14px", color: "#e4e5f1" }}>
                        <strong>Central Tendency & Variability:</strong> The mean wind speed is <strong>{dataset.windStats.mean} m/s</strong> with a standard deviation of <strong>{dataset.windStats.std} m/s</strong>.
                    </p>
                    <p style={{ margin: "4px 0", fontSize: "14px", color: "#e4e5f1" }}>
                        <strong>Distribution Shape:</strong> Skewness is <strong>{dataset.windStats.skewness}</strong> ({dataset.windStats.skewness > 0 ? "right-skewed" : "left-skewed"}), which is typical for wind energy distribution (often modeled by Weibull).
                    </p>
                </div>
            )}
        </div>
    );
}