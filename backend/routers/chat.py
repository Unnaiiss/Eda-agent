from fastapi import APIRouter
from models.chat_models import ChatRequest, ChatResponse
from services.ai_service import generate_response

router = APIRouter()

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    response_text = generate_response(request.message, request.context)
    return ChatResponse(response=response_text)
