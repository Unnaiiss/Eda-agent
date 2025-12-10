# Data Insights Agent

A full-stack web application that provides AI-powered data insights for small businesses. Upload your sales CSV files and get intelligent analysis, visualizations, and actionable recommendations.

## 🌐 Live Demo

- **Frontend:** [Deploy on Vercel](https://vercel.com/new/clone?repository-url=https://github.com/Unnaiiss/Eda-agent)
- **Backend:** See [DEPLOYMENT.md](DEPLOYMENT.md) for full deployment guide

## 🚀 Features

- **CSV Upload & Analysis** - Upload sales data and get instant statistical summaries
- **AI-Powered Insights** - Get intelligent business recommendations using Google Gemini AI
- **Interactive Charts** - Visualize your data with beautiful, responsive charts
- **AI Chatbot** - Ask questions about your data and get instant answers
- **PDF Reports** - Export comprehensive business reports

## 🛠️ Tech Stack

### Frontend
- React + TypeScript
- Vite
- Recharts for data visualization
- React Markdown for formatted responses

### Backend
- FastAPI (Python)
- Google Gemini AI API
- Pandas for data analysis
- Python-dotenv for environment management

## 📦 Installation

### Prerequisites
- Node.js (v16+)
- Python (v3.8+)
- Google Gemini API key

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Create a `.env` file in the `backend` directory:
```env
GEMINI_API_KEY=your_api_key_here
```

Get your API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

4. Start the backend server:
```bash
uvicorn main:app --reload
```

The backend will run on `http://localhost:8000`

### Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 🎯 Usage

1. **Upload CSV File** - Click "Select CSV" and upload your sales data
   - Required columns: Date, Product, Category, Quantity, Price, Total

2. **View Insights** - Automatically generated AI insights appear after upload

3. **Explore Charts** - Interactive visualizations of your sales data

4. **Chat with AI** - Ask questions about your data in the chat panel

5. **Export Report** - Download a comprehensive PDF report

## 📁 Project Structure

```
data-insights-agent/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── services/
│   │   └── ai_service.py    # Gemini AI integration
│   ├── routers/
│   │   ├── chat.py          # Chat endpoint
│   │   ├── upload.py        # File upload endpoint
│   │   └── report.py        # PDF report endpoint
│   ├── models/              # Pydantic models
│   ├── templates/           # HTML templates for reports
│   └── requirements.txt     # Python dependencies
├── src/
│   ├── components/          # React components
│   ├── types.ts            # TypeScript types
│   └── App.tsx             # Main application
├── .gitignore
└── README.md
```

## 🔒 Security

- **API keys** are stored in `.env` files (never committed to git)
- `.gitignore` configured to protect sensitive data
- Environment variables managed with `python-dotenv`

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Google Gemini AI for intelligent insights
- FastAPI for the robust backend framework
- React and Vite for the modern frontend experience
