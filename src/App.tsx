import { useState } from 'react';
import Navbar from './components/Navbar';
import UploadPanel from './components/UploadPanel';
import ChatPanel from './components/ChatPanel';
import InsightsPanel from './components/InsightsPanel';
import type { DatasetSummary, BusinessMetrics } from './types';

function App() {
  const [datasetSummary, setDatasetSummary] = useState<DatasetSummary | null>(null);
  const [businessMetrics, setBusinessMetrics] = useState<BusinessMetrics | null>(null);
  const [insights, setInsights] = useState<string | null>(null);

  const handleUploadSuccess = (data: { summary: DatasetSummary, business_metrics: BusinessMetrics, insights: string }) => {
    setDatasetSummary(data.summary);
    setBusinessMetrics(data.business_metrics);
    setInsights(data.insights);
  };

  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <div className="panel-container left">
          <ChatPanel isChatEnabled={!!datasetSummary} datasetSummary={datasetSummary} businessMetrics={businessMetrics} />
        </div>
        <div className="panel-container center">
          <InsightsPanel summary={datasetSummary} businessMetrics={businessMetrics} insights={insights} />
        </div>
        <div className="panel-container right">
          <UploadPanel onUploadSuccess={handleUploadSuccess} />
        </div>
      </main>
    </div>
  );
}

export default App;
