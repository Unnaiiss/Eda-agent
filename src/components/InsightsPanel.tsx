import React from 'react';
import type { DatasetSummary, BusinessMetrics } from '../types';
import SalesCharts from './SalesCharts';

interface InsightsPanelProps {
    summary: DatasetSummary | null;
    businessMetrics: BusinessMetrics | null;
    insights: string | null;
}

const InsightsPanel: React.FC<InsightsPanelProps> = ({ summary, businessMetrics, insights }) => {
    const [isExporting, setIsExporting] = React.useState(false);

    const handleExportReport = async () => {
        if (!summary || !businessMetrics || !insights) return;
        setIsExporting(true);
        try {
            const response = await fetch('http://localhost:8000/export-report', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    filename: summary.filename || 'data_report.csv',
                    summary: summary,
                    business_metrics: businessMetrics,
                    insights: insights
                }),
            });

            if (!response.ok) throw new Error('Failed to generate report');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'business_report.pdf';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Export failed:', error);
            alert('Failed to generate report. Please try again.');
        } finally {
            setIsExporting(false);
        }
    };

    if (!summary) {
        return (
            <div className="panel insights-panel" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                <div style={{ padding: '2rem', maxWidth: '400px' }}>
                    <h2 style={{ border: 'none', justifyContent: 'center', marginBottom: '1rem', color: 'var(--text-primary)' }}>No Data Available</h2>
                    <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                        Upload a CSV file to generate your Business Intelligence dashboard.
                    </p>
                </div>
            </div>
        );
    }

    if (businessMetrics && businessMetrics.metrics_available === false) {
        return (
            <div className="insights-panel" style={{ padding: '2rem' }}>
                <div className="card" style={{ border: '1px solid var(--warning)', background: 'rgba(234, 179, 8, 0.05)' }}>
                    <h3 style={{ color: 'var(--warning)', marginTop: 0 }}>Business KPIs Unavailable</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        We couldn't detect enough data to compute business metrics.
                        Please ensure your dataset contains columns for:
                    </p>
                    <ul style={{ color: 'var(--text-muted)', marginTop: '0.5rem', listStyleType: 'disc', paddingLeft: '1.5rem' }}>
                        <li><strong>Revenue</strong> (or Price + Quantity)</li>
                        <li><strong>Product</strong> names</li>
                        <li><strong>Date</strong> (for trends)</li>
                    </ul>
                </div>
                {summary && (
                    <div style={{ marginTop: '2rem' }}>
                        <h2 className="section-title">Dataset Summary</h2>
                        <div className="card">
                            <p><strong>Rows:</strong> {summary.rows}</p>
                            <p><strong>Columns:</strong> {summary.columns}</p>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    const { numeric_summary, column_names, dtypes, missing_values } = summary;
    const numericCols = Object.keys(numeric_summary);
    const firstMetric = numericCols.length > 0 ? numericCols[0] : null;
    const metricStats = firstMetric ? numeric_summary[firstMetric] : null;

    return (
        <div className="panel insights-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--panel-border)', paddingBottom: '0.75rem' }}>
                <h2 style={{ margin: 0, border: 'none', padding: 0 }}>Business Dashboard</h2>
                <button
                    onClick={handleExportReport}
                    disabled={isExporting}
                    style={{
                        padding: '0.5rem 1rem',
                        background: 'var(--primary-color)',
                        color: 'white',
                        border: 'none',
                        borderRadius: 'var(--radius-md)',
                        cursor: isExporting ? 'not-allowed' : 'pointer',
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        opacity: isExporting ? 0.7 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    {isExporting ? (
                        <>Processing...</>
                    ) : (
                        <>
                            <span style={{ fontSize: '1.1em' }}>📄</span> Download Report
                        </>
                    )}
                </button>
            </div>

            {/* AI Insights Text */}
            {insights && (
                <div className="card" style={{ background: 'rgba(99, 102, 241, 0.1)', borderColor: 'var(--primary-color)' }}>
                    <h3 className="text-gradient" style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>AI Strategy & Analysis</h3>
                    <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.95rem', lineHeight: '1.6', color: 'var(--text-primary)' }}>
                        {insights.replace(/\*/g, '')}
                    </div>
                </div>
            )}

            {/* KPI Cards */}
            {
                businessMetrics && businessMetrics.total_revenue > 0 ? (
                    <div className="kpi-grid">
                        <div className="card kpi-card">
                            <h3>Total Revenue</h3>
                            <p className="highlight positive">${businessMetrics.total_revenue.toLocaleString()}</p>
                        </div>
                        <div className="card kpi-card">
                            <h3>Orders</h3>
                            <p className="highlight">{businessMetrics.num_orders}</p>
                        </div>
                        <div className="card kpi-card">
                            <h3>Avg Order Value</h3>
                            <p className="highlight">${businessMetrics.avg_order_value.toFixed(2)}</p>
                        </div>
                        {businessMetrics.best_product && (
                            <div className="card kpi-card">
                                <h3>Best Product</h3>
                                <p className="detail" style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1rem', marginTop: '0.5rem' }}>
                                    {businessMetrics.best_product}
                                </p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="card" style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                        (Upload sales data with 'revenue' or 'price' & 'qty' columns to see Business KPIs)
                    </div>
                )
            }

            {/* Inventory Insights (Fast/Slow Movers) */}
            {
                businessMetrics && (businessMetrics.fast_movers?.length > 0 || businessMetrics.slow_movers?.length > 0) && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                        {/* Fast Movers */}
                        {businessMetrics.fast_movers?.length > 0 && (
                            <div className="card">
                                <h3 style={{ color: 'var(--success)', marginBottom: '1rem' }}>🚀 Fast Movers</h3>
                                <ul className="detail-list">
                                    {businessMetrics.fast_movers.map((item, idx) => (
                                        <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{item.product}</span>
                                            <div style={{ textAlign: 'right' }}>
                                                <span style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-primary)' }}>{item.quantity} units</span>
                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>${item.revenue.toLocaleString()}</span>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Slow Movers */}
                        {businessMetrics.slow_movers?.length > 0 && (
                            <div className="card">
                                <h3 style={{ color: 'var(--warning)', marginBottom: '1rem' }}>🐢 Slow Movers</h3>
                                <ul className="detail-list">
                                    {businessMetrics.slow_movers.map((item, idx) => (
                                        <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{item.product}</span>
                                            <div style={{ textAlign: 'right' }}>
                                                <span style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-primary)' }}>{item.quantity} units</span>
                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>${item.revenue.toLocaleString()}</span>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )
            }

            {/* Revenue Trends Overview */}
            {
                businessMetrics?.revenue_trends && (businessMetrics.revenue_trends.weekly.length > 0 || businessMetrics.revenue_trends.monthly.length > 0) && (
                    <div style={{ marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.2rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                            Revenue Trends Over Time
                        </h2>

                        {/* Trend Badges */}
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                            {[
                                { label: 'Weekly Trend', val: businessMetrics.revenue_trends.trend_direction.weekly },
                                { label: 'Monthly Trend', val: businessMetrics.revenue_trends.trend_direction.monthly }
                            ].map((trend, idx) => {
                                let color = 'var(--text-secondary)';
                                let icon = '➡️';
                                if (trend.val === 'up') { color = 'var(--success)'; icon = '↗️'; }
                                if (trend.val === 'down') { color = 'var(--error)'; icon = '↘️'; }

                                return trend.val ? (
                                    <div key={idx} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.25rem', minWidth: '200px' }}>
                                        <span style={{ fontSize: '1.5rem' }}>{icon}</span>
                                        <div>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>{trend.label}</span>
                                            <span style={{ fontSize: '1.1rem', fontWeight: 600, color: color, textTransform: 'capitalize' }}>
                                                {trend.val}
                                            </span>
                                        </div>
                                    </div>
                                ) : null;
                            })}
                        </div>

                        {/* Trend Interpretation */}
                        <div className="card" style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: '1.5' }}>
                                {businessMetrics.revenue_trends.trend_direction.monthly === 'up' &&
                                    "Your monthly revenue trend is increasing. Consider reinforcing what’s working in recent months."}
                                {businessMetrics.revenue_trends.trend_direction.monthly === 'down' &&
                                    "Your monthly revenue is declining. Investigate recent changes in products, pricing, or demand."}
                                {businessMetrics.revenue_trends.trend_direction.monthly === 'flat' &&
                                    "Your revenue is relatively flat. Small optimizations or new campaigns could help push growth."}
                                {!businessMetrics.revenue_trends.trend_direction.monthly &&
                                    "Upload more data to see trend analysis."}
                            </p>
                        </div>
                    </div>
                )
            }

            {/* Charts */}
            {
                businessMetrics && businessMetrics.total_revenue > 0 && (
                    <div style={{ marginBottom: '2rem' }}>
                        <SalesCharts
                            revenueByDate={businessMetrics.revenue_by_date}
                            revenueByCategory={businessMetrics.revenue_by_category}
                            topProducts={businessMetrics.top_products}
                            revenueTrends={businessMetrics.revenue_trends}
                        />
                    </div>
                )
            }

            <h2>Dataset Details</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                {metricStats && (
                    <div className="card">
                        <h3>{firstMetric} Stats</h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                            <div>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Mean</span>
                                <p style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)' }}>{metricStats.mean.toFixed(2)}</p>
                            </div>
                            <div>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Range</span>
                                <p style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>{metricStats.min} - {metricStats.max}</p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="card">
                    <h3>Data Structure</h3>
                    <ul className="detail-list">
                        {column_names.slice(0, 5).map(col => (
                            <li key={col}>
                                <strong style={{ color: 'var(--text-primary)' }}>{col}</strong>
                                <span style={{ color: 'var(--text-muted)' }}>{dtypes[col]}</span>
                            </li>
                        ))}
                        {column_names.length > 5 && <li style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>+{column_names.length - 5} more columns</li>}
                    </ul>
                </div>

                <div className="card">
                    <h3>Missing Values</h3>
                    <ul className="detail-list">
                        {Object.entries(missing_values)
                            .filter(([_, count]) => count > 0)
                            .map(([col, count]) => (
                                <li key={col} style={{ color: 'var(--warning)' }}>
                                    {col}: {count} missing
                                </li>
                            ))}
                        {Object.values(missing_values).every(c => c === 0) && (
                            <li style={{ color: 'var(--success)' }}>No missing values found!</li>
                        )}
                    </ul>
                </div>
            </div>
            {/* Profit Concentration (Pareto 80/20) */}
            {
                businessMetrics?.profit_concentration_products && businessMetrics.profit_concentration_products.total_products > 0 && (
                    <div style={{ marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.2rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                            Profit Concentration (Pareto 80/20)
                        </h2>

                        <div className="card">
                            <div style={{ marginBottom: '1.5rem' }}>
                                {(() => {
                                    const share20 = businessMetrics.profit_concentration_products?.top_share_20_pct || 0;
                                    let dependencyText = "Your revenue is well-diversified across many products.";
                                    let dependencyColor = "var(--success)";

                                    if (share20 > 70) {
                                        dependencyText = "Your revenue is highly concentrated in a small set of products (High Dependency Risk).";
                                        dependencyColor = "var(--error)";
                                    } else if (share20 >= 50) {
                                        dependencyText = "Your revenue is moderately concentrated in top products.";
                                        dependencyColor = "var(--warning)";
                                    }

                                    return (
                                        <p style={{ color: dependencyColor, fontWeight: 500, fontSize: '1rem', marginBottom: '1rem' }}>
                                            {dependencyText}
                                        </p>
                                    );
                                })()}

                                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                    <div className="kpi-card" style={{ padding: '1rem', minWidth: '150px', flex: 1 }}>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Top 10% Products</span>
                                        <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                            {businessMetrics.profit_concentration_products.top_share_10_pct}% <span style={{ fontSize: '0.8rem', fontWeight: 400 }}>of Revenue</span>
                                        </p>
                                    </div>
                                    <div className="kpi-card" style={{ padding: '1rem', minWidth: '150px', flex: 1, border: '1px solid var(--primary-color)' }}>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--primary-color)' }}>Top 20% Products</span>
                                        <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                            {businessMetrics.profit_concentration_products.top_share_20_pct}% <span style={{ fontSize: '0.8rem', fontWeight: 400 }}>of Revenue</span>
                                        </p>
                                    </div>
                                    <div className="kpi-card" style={{ padding: '1rem', minWidth: '150px', flex: 1 }}>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Top 30% Products</span>
                                        <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                            {businessMetrics.profit_concentration_products.top_share_30_pct}% <span style={{ fontSize: '0.8rem', fontWeight: 400 }}>of Revenue</span>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--text-muted)' }}>Rank</th>
                                            <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--text-muted)' }}>Product</th>
                                            <th style={{ textAlign: 'right', padding: '0.75rem', color: 'var(--text-muted)' }}>Revenue</th>
                                            <th style={{ textAlign: 'right', padding: '0.75rem', color: 'var(--text-muted)' }}>Share %</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {businessMetrics.profit_concentration_products.top_n_products.map((item) => (
                                            <tr key={item.rank} style={{
                                                borderBottom: '1px solid rgba(255,255,255,0.05)',
                                                background: item.rank <= 3 ? 'rgba(99, 102, 241, 0.05)' : 'transparent'
                                            }}>
                                                <td style={{ padding: '0.75rem', color: 'var(--text-secondary)' }}>#{item.rank}</td>
                                                <td style={{ padding: '0.75rem', color: 'var(--text-primary)', fontWeight: 500 }}>{item.product}</td>
                                                <td style={{ padding: '0.75rem', textAlign: 'right', color: 'var(--text-primary)' }}>${item.revenue.toLocaleString()}</td>
                                                <td style={{ padding: '0.75rem', textAlign: 'right', color: 'var(--text-secondary)' }}>{item.share_pct}%</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )
            }

        </div >
    );
};

export default InsightsPanel;
