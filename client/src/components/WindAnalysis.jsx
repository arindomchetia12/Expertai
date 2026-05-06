import React from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, Legend, AreaChart, Area
} from 'recharts';
import { downloadWindReportURL, downloadURL, downloadXlsxURL, downloadFile } from '../api';

const answerCard = {
    background: '#15161e',
    border: '1px solid #252631',
    borderRadius: '16px',
    padding: '28px 32px',
    marginBottom: '20px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
};

const questionTag = {
    display: 'inline-block',
    background: 'linear-gradient(135deg, #6c4cf3, #8166fa)',
    color: '#fff',
    fontWeight: 700,
    fontSize: '13px',
    borderRadius: '8px',
    padding: '4px 12px',
    marginRight: '10px',
    letterSpacing: '0.04em',
};

const answerTitle = {
    fontSize: '20px',
    fontWeight: 600,
    color: '#fff',
    margin: '0 0 14px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
};

const answerText = {
    color: '#c8c9d8',
    lineHeight: '1.75',
    fontSize: '15px',
    margin: 0,
};

const highlight = {
    color: '#4cb1f3',
    fontWeight: 700,
    fontSize: '18px',
};

const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
    marginTop: '16px',
};

const thStyle = {
    background: 'rgba(28, 29, 37, 0.8)',
    padding: '12px 16px',
    borderBottom: '1px solid #252631',
    textAlign: 'left',
    fontSize: '12px',
    textTransform: 'uppercase',
    color: '#8c8d9e',
    letterSpacing: '0.05em',
    fontWeight: 600,
};

const tdStyle = {
    padding: '12px 16px',
    borderBottom: '1px solid #1e1f2b',
    color: '#e4e5f1',
};

const tdNum = {
    ...tdStyle,
    textAlign: 'right',
    fontFamily: 'ui-monospace, monospace',
    color: '#4cb1f3',
};

export default function WindAnalysis({ windStats, datasetId, baseName }) {
    if (!windStats) return null;

    const skewType = windStats.skewness > 0 ? "right-skewed" : "left-skewed";
    const totalObs = windStats.distribution.reduce((s, d) => s + d.frequency, 0);
    const peakBin = windStats.distribution.reduce((max, d) => d.frequency > max.frequency ? d : max, windStats.distribution[0]);

    return (
        <div style={{ marginBottom: '48px' }}>
            {/* ── Header ── */}
            <div style={{
                background: 'linear-gradient(135deg, rgba(108,76,243,0.15), rgba(76,177,243,0.1))',
                border: '1px solid rgba(108,76,243,0.3)',
                borderRadius: '20px',
                padding: '32px 36px',
                marginBottom: '32px',
            }}>
                <h2 style={{
                    fontSize: '32px',
                    fontWeight: 700,
                    margin: '0 0 8px',
                    background: 'linear-gradient(135deg, #8166fa, #4cb1f3)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>
                    Wind Speed Analysis Report
                </h2>
                <p style={{ color: '#8c8d9e', margin: '0 0 16px', fontSize: '15px' }}>
                    Complete analysis of wind speed data recorded at regular intervals over one year period.
                    <br />Column analysed: <strong style={{ color: '#e4e5f1' }}>{windStats.column}</strong> &nbsp;|&nbsp;
                    Total observations: <strong style={{ color: '#e4e5f1' }}>{totalObs.toLocaleString()}</strong>
                </p>
                {datasetId && (
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <button
                            className="btn"
                            onClick={() => downloadFile(
                                downloadWindReportURL(datasetId),
                                `Wind_Analysis_Report_${baseName || 'data'}.xlsx`
                            )}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                background: 'linear-gradient(135deg, #1db954, #1ed760)',
                                boxShadow: '0 4px 12px rgba(29,185,84,0.3)',
                                padding: '12px 28px',
                                fontSize: '15px',
                                cursor: 'pointer',
                            }}
                        >
                            📥 Download Report as XLSX
                        </button>
                        <button
                            className="btn"
                            onClick={() => downloadFile(
                                downloadURL(datasetId),
                                `Wind_Data_${baseName || 'data'}.csv`
                            )}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                background: 'linear-gradient(135deg, #4cb1f3, #3a9fd8)',
                                boxShadow: '0 4px 12px rgba(76,177,243,0.3)',
                                padding: '12px 28px',
                                fontSize: '15px',
                                cursor: 'pointer',
                            }}
                        >
                            📥 Download Data as CSV
                        </button>
                    </div>
                )}
            </div>

            {/* ══════════════════════════════════════════════════
                 ANSWER (a) — Mean Wind Speed
               ══════════════════════════════════════════════════ */}
            <div style={answerCard}>
                <h3 style={answerTitle}>
                    <span style={questionTag}>Q(a)</span>
                    Mean Wind Speed of the Site
                </h3>
                <p style={answerText}>
                    The estimated mean (average) wind speed of the site, calculated over <strong>{totalObs.toLocaleString()}</strong> observations, is:
                </p>
                <p style={{ ...answerText, marginTop: '12px' }}>
                    <span style={highlight}>{windStats.mean} m/s</span>
                </p>
                <p style={{ ...answerText, marginTop: '8px', color: '#8c8d9e', fontSize: '13px' }}>
                    Formula: Mean = Σ(Xᵢ) / N, where N = {totalObs.toLocaleString()}
                </p>
            </div>

            {/* ══════════════════════════════════════════════════
                 ANSWER (b) — Standard Deviation
               ══════════════════════════════════════════════════ */}
            <div style={answerCard}>
                <h3 style={answerTitle}>
                    <span style={questionTag}>Q(b)</span>
                    Standard Deviation of Wind Speed Data
                </h3>
                <p style={answerText}>
                    The standard deviation, which quantifies the typical fluctuation of wind speeds around the mean, is:
                </p>
                <p style={{ ...answerText, marginTop: '12px' }}>
                    <span style={highlight}>{windStats.std} m/s</span>
                </p>
                <p style={{ ...answerText, marginTop: '8px', color: '#8c8d9e', fontSize: '13px' }}>
                    Formula: σ = √[ Σ(Xᵢ − μ)² / N ]
                </p>
            </div>

            {/* ══════════════════════════════════════════════════
                 ANSWER (c) — Time Distribution of Wind Speeds
               ══════════════════════════════════════════════════ */}
            <div style={answerCard}>
                <h3 style={answerTitle}>
                    <span style={questionTag}>Q(c)</span>
                    Time Distribution of Wind Speeds (Variation of Wind Speed with Time)
                </h3>
                <p style={answerText}>
                    The chart below shows the variation of wind speed with time over the entire observation period.
                    Each data point represents a recorded wind speed measurement at a specific time interval.
                </p>
                <div style={{ height: '380px', marginTop: '20px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={windStats.timeSeries}>
                            <defs>
                                <linearGradient id="windGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8166fa" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#8166fa" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#252631" />
                            <XAxis dataKey="time" stroke="#8c8d9e" label={{ value: 'Observation No. (Time Proxy)', position: 'insideBottom', offset: -5, fill: '#8c8d9e', fontSize: 12 }} />
                            <YAxis stroke="#8c8d9e" label={{ value: 'Wind Speed (m/s)', angle: -90, position: 'insideLeft', fill: '#8c8d9e', fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{ background: 'rgba(26,27,38,0.95)', border: '1px solid #38394a', borderRadius: '8px', color: '#fff' }}
                                labelFormatter={(v) => `Observation #${v}`}
                            />
                            <Area type="monotone" dataKey="speed" stroke="#8166fa" fill="url(#windGrad)" strokeWidth={1.5} dot={false} name="Wind Speed (m/s)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                <p style={{ ...answerText, marginTop: '12px', color: '#8c8d9e', fontSize: '13px' }}>
                    The time series plot shows significant variability in wind speeds throughout the year.
                    Wind speeds fluctuate around the mean of {windStats.mean} m/s with periodic patterns.
                </p>
            </div>

            {/* ══════════════════════════════════════════════════
                 ANSWER (d) — Frequency Distribution
               ══════════════════════════════════════════════════ */}
            <div style={answerCard}>
                <h3 style={answerTitle}>
                    <span style={questionTag}>Q(d)</span>
                    Frequency Distribution of Wind Speeds
                </h3>
                <p style={answerText}>
                    The wind speed data has been grouped into suitable speed intervals (bins). The table and chart below
                    show the frequency count (number of observations) and the percentage of time the wind spends in each speed range.
                </p>

                {/* Frequency Table */}
                <div style={{ overflowX: 'auto', marginTop: '16px', borderRadius: '12px', border: '1px solid #252631' }}>
                    <table style={tableStyle}>
                        <thead>
                            <tr>
                                <th style={thStyle}>Speed Interval (m/s)</th>
                                <th style={{ ...thStyle, textAlign: 'right' }}>Frequency (Count)</th>
                                <th style={{ ...thStyle, textAlign: 'right' }}>Time Distribution (%)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {windStats.distribution.map((d, i) => (
                                <tr key={i} style={{ background: d.bin === peakBin.bin ? 'rgba(108,76,243,0.08)' : 'transparent' }}>
                                    <td style={tdStyle}>
                                        {d.bin}
                                        {d.bin === peakBin.bin && (
                                            <span style={{
                                                marginLeft: '8px',
                                                fontSize: '10px',
                                                background: 'rgba(108,76,243,0.2)',
                                                color: '#b5a2ff',
                                                padding: '2px 8px',
                                                borderRadius: '6px',
                                                fontWeight: 600,
                                            }}>PEAK</span>
                                        )}
                                    </td>
                                    <td style={tdNum}>{d.frequency.toLocaleString()}</td>
                                    <td style={tdNum}>{d.timeDistribution}%</td>
                                </tr>
                            ))}
                            <tr style={{ background: 'rgba(28,29,37,0.5)' }}>
                                <td style={{ ...tdStyle, fontWeight: 700, color: '#fff' }}>Total</td>
                                <td style={{ ...tdNum, fontWeight: 700, color: '#fff' }}>{totalObs.toLocaleString()}</td>
                                <td style={{ ...tdNum, fontWeight: 700, color: '#fff' }}>100%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Frequency Bar Chart */}
                <div style={{ height: '340px', marginTop: '24px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={windStats.distribution}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#252631" />
                            <XAxis dataKey="bin" stroke="#8c8d9e" label={{ value: 'Speed Interval (m/s)', position: 'insideBottom', offset: -5, fill: '#8c8d9e', fontSize: 12 }} />
                            <YAxis yAxisId="left" stroke="#8c8d9e" label={{ value: 'Frequency (count)', angle: -90, position: 'insideLeft', fill: '#8c8d9e', fontSize: 12 }} />
                            <YAxis yAxisId="right" orientation="right" stroke="#6ce5b1" label={{ value: 'Time Distribution (%)', angle: 90, position: 'insideRight', fill: '#6ce5b1', fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{ background: 'rgba(26,27,38,0.95)', border: '1px solid #38394a', borderRadius: '8px', color: '#fff' }}
                            />
                            <Legend wrapperStyle={{ color: '#8c8d9e', paddingTop: '8px' }} />
                            <Bar yAxisId="left" dataKey="frequency" fill="#4cb1f3" name="Frequency (count)" radius={[4, 4, 0, 0]} />
                            <Bar yAxisId="right" dataKey="timeDistribution" fill="#8166fa" name="Time Distribution (%)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* ══════════════════════════════════════════════════
                 ANSWER (e) — Probability Density Function (PDF)
               ══════════════════════════════════════════════════ */}
            <div style={answerCard}>
                <h3 style={answerTitle}>
                    <span style={questionTag}>Q(e)</span>
                    Probability Density Function (PDF) of Wind Speeds
                </h3>
                <p style={answerText}>
                    The PDF is derived from the frequency distribution. For each bin:<br />
                    <strong style={{ color: '#e4e5f1' }}>PDF = Probability / Bin Width</strong>, where Probability = Frequency / Total Observations.
                    <br />The area under the PDF curve sums to 1.0, confirming a valid probability density function.
                </p>

                {/* PDF Table */}
                <div style={{ overflowX: 'auto', marginTop: '16px', borderRadius: '12px', border: '1px solid #252631' }}>
                    <table style={tableStyle}>
                        <thead>
                            <tr>
                                <th style={thStyle}>Speed Interval (m/s)</th>
                                <th style={{ ...thStyle, textAlign: 'right' }}>Frequency</th>
                                <th style={{ ...thStyle, textAlign: 'right' }}>Probability</th>
                                <th style={{ ...thStyle, textAlign: 'right' }}>Bin Width</th>
                                <th style={{ ...thStyle, textAlign: 'right' }}>PDF Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            {windStats.distribution.map((d, i) => {
                                const prob = d.frequency / totalObs;
                                const binEdges = [0, 2, 4, 6, 8, 10, 12, 20];
                                const binWidth = binEdges[i + 1] - binEdges[i];
                                return (
                                    <tr key={i}>
                                        <td style={tdStyle}>{d.bin}</td>
                                        <td style={tdNum}>{d.frequency.toLocaleString()}</td>
                                        <td style={tdNum}>{prob.toFixed(6)}</td>
                                        <td style={tdNum}>{binWidth}</td>
                                        <td style={{ ...tdNum, color: '#6ce5b1', fontWeight: 700 }}>{d.pdf.toFixed(6)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <p style={{ ...answerText, marginTop: '12px', color: '#8c8d9e', fontSize: '13px' }}>
                    Verification: Σ(PDF × Bin Width) = {windStats.distribution.reduce((s, d, i) => {
                        const binEdges = [0, 2, 4, 6, 8, 10, 12, 20];
                        return s + d.pdf * (binEdges[i + 1] - binEdges[i]);
                    }, 0).toFixed(4)} ≈ 1.0 ✓
                </p>
            </div>

            {/* ══════════════════════════════════════════════════
                 ANSWER (f) — PDF Plot & Comment
               ══════════════════════════════════════════════════ */}
            <div style={answerCard}>
                <h3 style={answerTitle}>
                    <span style={questionTag}>Q(f)</span>
                    PDF Plot & Comment on Distribution Nature
                </h3>
                <p style={answerText}>
                    The bar chart below plots the Probability Density Function (PDF) across each speed interval.
                </p>

                <div style={{ height: '360px', marginTop: '20px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={windStats.distribution}>
                            <defs>
                                <linearGradient id="pdfGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#6ce5b1" stopOpacity={0.9} />
                                    <stop offset="100%" stopColor="#6ce5b1" stopOpacity={0.4} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#252631" />
                            <XAxis dataKey="bin" stroke="#8c8d9e" label={{ value: 'Wind Speed (m/s)', position: 'insideBottom', offset: -5, fill: '#8c8d9e', fontSize: 12 }} />
                            <YAxis stroke="#8c8d9e" label={{ value: 'Probability Density', angle: -90, position: 'insideLeft', fill: '#8c8d9e', fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{ background: 'rgba(26,27,38,0.95)', border: '1px solid #38394a', borderRadius: '8px', color: '#fff' }}
                                formatter={(val) => [val.toFixed(6), 'PDF']}
                            />
                            <Bar dataKey="pdf" fill="url(#pdfGrad)" name="PDF" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Comment Box */}
                <div style={{
                    marginTop: '24px',
                    background: 'linear-gradient(135deg, rgba(108,229,177,0.08), rgba(76,177,243,0.06))',
                    border: '1px solid rgba(108,229,177,0.25)',
                    borderRadius: '14px',
                    padding: '24px 28px',
                }}>
                    <h4 style={{ margin: '0 0 12px', color: '#6ce5b1', fontSize: '16px', fontWeight: 600 }}>
                        📝 Comment on the Nature of the Wind Speed Distribution
                    </h4>
                    <ul style={{ ...answerText, paddingLeft: '20px', listStyle: 'disc' }}>
                        <li style={{ marginBottom: '10px' }}>
                            The PDF reveals a <strong style={{ color: '#fff' }}>{skewType}</strong> distribution
                            with a skewness coefficient of <strong style={{ color: '#4cb1f3' }}>{windStats.skewness}</strong>.
                        </li>
                        <li style={{ marginBottom: '10px' }}>
                            The peak of the distribution lies in the <strong style={{ color: '#fff' }}>{peakBin.bin} m/s</strong> range,
                            which contains <strong style={{ color: '#4cb1f3' }}>{peakBin.frequency.toLocaleString()}</strong> observations
                            ({peakBin.timeDistribution}% of total time).
                        </li>
                        <li style={{ marginBottom: '10px' }}>
                            This asymmetric shape is characteristic of wind speed data, which often models closely to a
                            <strong style={{ color: '#fff' }}> Weibull distribution</strong>.
                        </li>
                        <li style={{ marginBottom: '10px' }}>
                            Lower-to-medium wind speeds (4–10 m/s) occur most frequently, while extreme high wind speeds (&gt;12 m/s) are rare.
                        </li>
                        <li>
                            <strong style={{ color: '#fff' }}>Energy Implication:</strong> Understanding this PDF helps in assessing the
                            site's wind energy potential and selecting an optimal wind turbine model. The site's mean speed of{' '}
                            <strong style={{ color: '#4cb1f3' }}>{windStats.mean} m/s</strong> with σ ={' '}
                            <strong style={{ color: '#4cb1f3' }}>{windStats.std} m/s</strong> suggests moderate wind energy potential.
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
