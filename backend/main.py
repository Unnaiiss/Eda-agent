from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import chat, upload, report

import os

app = FastAPI()

# CORS origins - supports both local development and production
origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:3000",
    # Add your Vercel deployment URL here after deployment
    "https://*.vercel.app",
    "https://vercel.app",
]

# Allow all origins in development, specific origins in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if os.getenv("ENVIRONMENT") == "production" else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router)
app.include_router(upload.router)
app.include_router(report.router)

@app.get("/")
def read_root():
    return {"message": "Small Business Data Insights Agent Backend"}
