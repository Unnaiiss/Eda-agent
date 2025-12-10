from fastapi import APIRouter, UploadFile, File, HTTPException
import pandas as pd
import io
from services.data_service import summarize, compute_business_metrics
from services.ai_service import generate_insights_from_summary

router = APIRouter()

@router.post("/upload-csv")
async def upload_csv(file: UploadFile = File(...)):
    try:
        # Read file content into memory
        contents = await file.read()
        
        # Parse CSV
        df = pd.read_csv(io.BytesIO(contents))
        
        # Generate Summary
        summary = summarize(df)
        summary['filename'] = file.filename

        # Compute Business Metrics
        business_metrics = compute_business_metrics(df.copy()) # Pass copy to avoid side effects if function mutates
        
        # Generate AI Insights
        insights_text = generate_insights_from_summary(summary, business_metrics)

        return {
            "filename": file.filename,
            "summary": summary,
            "business_metrics": business_metrics,
            "insights": insights_text
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing CSV: {str(e)}")
