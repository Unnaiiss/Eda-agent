from pydantic import BaseModel
from typing import Dict, Any, Optional

class ReportRequest(BaseModel):
    filename: str
    summary: Dict[str, Any]
    business_metrics: Dict[str, Any]
    insights: str
