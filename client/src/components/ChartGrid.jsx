import {
    ResponsiveContainer,
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    Legend,
} from "recharts";

const COLORS = ["#6c4cf3", "#34c5b8", "#f3a14c", "#e35d8a", "#4cb1f3", "#9b6cf3"];

function ChartCard({ chart }) {
    return (
        <div className="chart-card">
            <h3>{chart.title}</h3>
            <p>{chart.caption}</p>
            <div className="chart-body">
                <ResponsiveContainer width="100%" height="100%">
                    {chart.type === "bar" ? (
                        <BarChart data={chart.data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                            <XAxis dataKey={chart.xKey} fontSize={11} />
                            <YAxis fontSize={11} />
                            <Tooltip />
                            <Bar dataKey={chart.yKey} fill={COLORS[0]} radius={[4, 4, 0, 0]} />
                        </BarChart>
                    ) : chart.type === "line" ? (
                        <LineChart data={chart.data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                            <XAxis dataKey={chart.xKey} fontSize={11} />
                            <YAxis fontSize={11} />
                            <Tooltip />
                            <Line
                                type="monotone"
                                dataKey={chart.yKey}
                                stroke={COLORS[0]}
                                strokeWidth={2}
                                dot={false}
                            />
                        </LineChart>
                    ) : (
                        <PieChart>
                            <Tooltip />
                            <Legend />
                            <Pie
                                data={chart.data}
                                dataKey={chart.yKey}
                                nameKey={chart.xKey}
                                outerRadius={90}
                                innerRadius={45}
                            >
                                {chart.data.map((_, i) => (
                                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                ))}
                            </Pie>
                        </PieChart>
                    )}
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default function ChartGrid({ charts }) {
    if (!charts || charts.length === 0) {
        return (
            <div style={{ background: "#fff", padding: 24, borderRadius: 12, textAlign: "center", color: "#6b6b80" }}>
                No charts could be generated for this dataset.
            </div>
        );
    }
    return (
        <div className="charts">
            {charts.map((c) => (
                <ChartCard key={c.id} chart={c} />
            ))}
        </div>
    );
}