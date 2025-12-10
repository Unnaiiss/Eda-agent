import React, { useState } from 'react';
import type { DatasetSummary, BusinessMetrics } from '../types';

interface UploadResponse {
    filename: string;
    summary: any;
    business_metrics: BusinessMetrics;
    insights: string;
}

const UploadPanel: React.FC<{ onUploadSuccess: (data: { summary: DatasetSummary, business_metrics: BusinessMetrics, insights: string }) => void }> = ({ onUploadSuccess }) => {
    const [summary, setSummary] = useState<DatasetSummary | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const uploadFile = async (file: File) => {
        setIsLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await fetch("http://localhost:8000/upload-csv", {
                method: "POST",
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.detail || `Upload failed: ${response.statusText}`);
            }

            const rawData: UploadResponse = await response.json();

            const summaryData: DatasetSummary = {
                filename: rawData.filename,
                ...rawData.summary
            };

            setSummary(summaryData);

            onUploadSuccess({
                summary: summaryData,
                business_metrics: rawData.business_metrics,
                insights: rawData.insights
            });

        } catch (err: any) {
            console.error(err);
            setError(err.message || "Upload failed. Check backend.");
            setSummary(null);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            uploadFile(file);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const file = e.dataTransfer.files?.[0];
        if (file && file.type === "text/csv") {
            uploadFile(file);
        } else if (file) {
            setError("Please upload a valid CSV file.");
        }
    };

    return (
        <div className="panel upload-panel">
            <h2>Upload Data</h2>
            <div
                className={`upload-box ${isDragging ? 'dragging' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                style={{ position: 'relative' }}
            >
                <label htmlFor="csv-upload" className="upload-label">
                    {isLoading ? 'Uploading...' : summary ? 'Change File' : 'Select CSV'}
                </label>
                <input
                    id="csv-upload"
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                />

                {summary && !isLoading && (
                    <p className="file-name" style={{ color: 'var(--text-primary)', marginTop: '0.5rem', fontWeight: 500 }}>
                        {summary.filename}
                    </p>
                )}

                {!summary && !isLoading && (
                    <p className="placeholder-text" style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
                        or drag and drop here
                    </p>
                )}
            </div>

            <div className="dataset-summary" style={{ marginTop: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Status</h3>
                {isLoading ? (
                    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary-color)' }}>
                        <div className="spinner"></div> {/* Text fallback if no spinner class */}
                        <span>Analyzing data points...</span>
                    </div>
                ) : error ? (
                    <div className="card" style={{ borderColor: 'var(--error)', background: 'rgba(239, 68, 68, 0.1)' }}>
                        <p style={{ color: 'var(--error)', fontWeight: 500 }}>{error}</p>
                    </div>
                ) : summary ? (
                    <div className="card">
                        <ul className="detail-list">
                            <li><strong>Rows</strong> <span>{summary.rows.toLocaleString()}</span></li>
                            <li><strong>Columns</strong> <span>{summary.columns}</span></li>
                            <li style={{ color: 'var(--success)' }}>Analysis Complete</li>
                        </ul>
                    </div>
                ) : (
                    <p className="placeholder-text" style={{ fontStyle: 'italic' }}>
                        Waiting for upload...
                    </p>
                )}
            </div>
        </div>
    );
};

export default UploadPanel;
