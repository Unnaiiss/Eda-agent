from fastapi import APIRouter, HTTPException, Response
from fastapi.responses import StreamingResponse
from jinja2 import Environment, FileSystemLoader
from xhtml2pdf import pisa
import io
import datetime
from models.report_models import ReportRequest
import os

router = APIRouter()

# Setup Jinja2 Environment
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEMPLATES_DIR = os.path.join(BASE_DIR, "templates")

env = Environment(loader=FileSystemLoader(TEMPLATES_DIR))

@router.post("/export-report")
async def export_report(request: ReportRequest):
    try:
        template = env.get_template("report.html")
        
        # Current time
        generated_at = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        # Render HTML
        html_content = template.render(
            title="Sales Performance Report",
            filename=request.filename,
            generated_at=generated_at,
            summary=request.summary,
            business_metrics=request.business_metrics,
            insights=request.insights
        )
        
        # Generate PDF using xhtml2pdf
        pdf_stream = io.BytesIO()
        pisa_status = pisa.CreatePDF(
            io.BytesIO(html_content.encode('utf-8')),
            dest=pdf_stream
        )

        if pisa_status.err:
            raise Exception("PDF generation error")

        pdf_bytes = pdf_stream.getvalue()
        
        # Return as streaming response
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=business_report.pdf"
            }
        )
        
    except Exception as e:
        print(f"Error generating PDF: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate report: {str(e)}")
