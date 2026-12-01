import React from "react";
import "../styles/RiskTrendChart.css";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function RiskTrendChart({ history = [] }) {
  const chartData = [...history]
    .filter((item) => item.riskScore !== null && item.riskScore !== undefined)
    .sort(
      (a, b) =>
        new Date(a.recordedAt) - new Date(b.recordedAt)
    )
    .map((item) => ({
      date: new Date(item.recordedAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
      }),
      score: Number(item.riskScore),
      risk: item.overallRisk
    }));

  if (chartData.length === 0) {
    return (
      <div className="risk-trend-empty">
        No risk history available to display.
      </div>
    );
  }

  return (
    <div className="risk-trend-container">
      <h2>Risk Trend Analysis</h2>
      <p>Track how the destination risk score changes over time.</p>

      <ResponsiveContainer width="100%" height={320}>
        <LineChart
          data={chartData}
          margin={{ top: 20, right: 25, left: 5, bottom: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="date" />

          <YAxis
            domain={[0, 100]}
            ticks={[0, 20, 40, 60, 80, 100]}
          />

          <Tooltip
            formatter={(value, name, props) => [
              `${value}/100 (${props.payload.risk})`,
              "Risk Score"
            ]}
          />

          <Line
            type="monotone"
            dataKey="score"
            stroke="#2563eb"
            strokeWidth={3}
            dot={{ r: 5 }}
            activeDot={{ r: 8 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default RiskTrendChart;