import React from 'react';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import type { BusinessMetrics } from '../types';

interface SalesChartsProps {
    revenueByDate: BusinessMetrics['revenue_by_date'];
    revenueByCategory: BusinessMetrics['revenue_by_category'];
    topProducts: BusinessMetrics['top_products'];
    revenueTrends?: BusinessMetrics['revenue_trends'];
}

const SalesCharts: React.FC<SalesChartsProps> = ({ revenueByDate, revenueByCategory, topProducts, revenueTrends }) => {
    return (
        <div className="sales-charts-container">
            {revenueByDate && revenueByDate.length > 0 && (
                <div className="card chart-section" style={{ border: 'none', background: 'transparent', padding: 0 }}>
                    <h3>Daily Revenue</h3>
                    <div style={{ width: '100%', height: 300, marginTop: '1rem' }}>
                        <ResponsiveContainer>
                            <LineChart data={revenueByDate}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                                <XAxis
                                    dataKey="date"
                                    fontSize={12}
                                    tickFormatter={(str) => str.slice(5)}
                                    stroke="#9ca3af"
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    fontSize={12}
                                    stroke="#9ca3af"
                                    tickFormatter={(val) => `$${val}`}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f9fafb', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)' }}
                                    itemStyle={{ color: '#f9fafb' }}
                                />
                                <Legend wrapperStyle={{ paddingTop: '10px' }} />
                                <Line
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#818cf8"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: '#818cf8', strokeWidth: 0 }}
                                    activeDot={{ r: 6, strokeWidth: 0 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Monthly Trend Chart */}
            {revenueTrends?.monthly && revenueTrends.monthly.length > 0 && (
                <div className="card chart-section" style={{ border: 'none', background: 'transparent', padding: 0, marginTop: '2rem' }}>
                    <h3>Monthly Revenue</h3>
                    <div style={{ width: '100%', height: 300, marginTop: '1rem' }}>
                        <ResponsiveContainer>
                            <LineChart data={revenueTrends.monthly}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                                <XAxis
                                    dataKey="year_month"
                                    fontSize={12}
                                    stroke="#9ca3af"
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    fontSize={12}
                                    stroke="#9ca3af"
                                    tickFormatter={(val) => `$${val}`}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f9fafb', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)' }}
                                    itemStyle={{ color: '#f9fafb' }}
                                />
                                <Legend wrapperStyle={{ paddingTop: '10px' }} />
                                <Line
                                    type="monotone"
                                    dataKey="revenue"
                                    name="Monthly Revenue"
                                    stroke="#34d399"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: '#34d399', strokeWidth: 0 }}
                                    activeDot={{ r: 6, strokeWidth: 0 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            <div className="charts-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
                {revenueByCategory && revenueByCategory.length > 0 && (
                    <div className="card chart-section" style={{ border: 'none', background: 'transparent', padding: 0, margin: 0 }}>
                        <h3>Sales by Category</h3>
                        <div style={{ width: '100%', height: 250, marginTop: '1rem' }}>
                            <ResponsiveContainer>
                                <BarChart data={revenueByCategory}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                                    <XAxis dataKey="category" fontSize={12} stroke="#9ca3af" tickLine={false} axisLine={false} />
                                    <YAxis fontSize={12} stroke="#9ca3af" tickLine={false} axisLine={false} />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f9fafb' }}
                                    />
                                    <Bar dataKey="revenue" fill="#34d399" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {topProducts && topProducts.length > 0 && (
                    <div className="card chart-section" style={{ border: 'none', background: 'transparent', padding: 0, margin: 0 }}>
                        <h3>Top 5 Products</h3>
                        <div style={{ width: '100%', height: 250, marginTop: '1rem' }}>
                            <ResponsiveContainer>
                                <BarChart data={topProducts} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                                    <XAxis type="number" fontSize={12} stroke="#9ca3af" tickLine={false} axisLine={false} />
                                    <YAxis dataKey="product" type="category" width={100} fontSize={11} stroke="#9ca3af" tickLine={false} axisLine={false} />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f9fafb' }}
                                    />
                                    <Bar dataKey="revenue" fill="#a78bfa" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SalesCharts;
