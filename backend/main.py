from fastapi import FastAPI, UploadFile, File, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import os
import uuid
import logging
from ocr_service import OCRService
from llm_client import LLMClient
from typing import Optional

# Setup Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="GenAI OCR Chatbot")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Services
ocr_service = OCRService()
llm_client = LLMClient()

# Temp storage
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

class ChatRequest(BaseModel):
    user_query: str
    document_context: str

@app.get("/")
def health_check():
    return {"status": "running", "message": "OCR Backend is ready"}

@app.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    x_mistral_key: Optional[str] = Header(None)
):
    """
    Receives a document, runs OCR, and returns the extracted text.
    """
    if not x_mistral_key:
        raise HTTPException(status_code=400, detail="Missing x-mistral-key header")

    file_id = str(uuid.uuid4())
    file_extension = file.filename.split(".")[-1]
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}.{file_extension}")

    try:
        # Save file to disk
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        logger.info(f"File saved to {file_path}")

        # Run OCR
        extracted_text = ocr_service.process_file(file_path, file_extension, x_mistral_key)
        
        return {
            "file_id": file_id,
            "filename": file.filename,
            "extracted_text": extracted_text,
            "message": "OCR completed successfully"
        }

    except Exception as e:
        logger.error(f"Error in /upload: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
async def chat_with_document(
    request: ChatRequest,
    x_gemini_key: Optional[str] = Header(None)
):
    """
    Accepts extracted text and a query (JSON), sends to Gemini.
    """
    if not x_gemini_key:
        raise HTTPException(status_code=400, detail="Missing x-gemini-key header")

    if not request.user_query:
        raise HTTPException(status_code=400, detail="Missing query")

    logger.info(f"Received query: {request.user_query}")
    logger.info(f"Context length: {len(request.document_context)}")
    
    response = llm_client.generate_chat_response(request.document_context, request.user_query, x_gemini_key)
    
    return {"answer": response}