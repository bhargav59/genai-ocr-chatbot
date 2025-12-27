import requests
import logging
import os

logger = logging.getLogger(__name__)

class OCRService:
    def process_file(self, file_path: str, file_type: str, api_key: str) -> str:
        """
        Extracts text from a given file using Mistral OCR API via requests.
        """
        logger.info(f"Processing file: {file_path} (Type: {file_type}) with Mistral OCR")
        
        url = "https://api.mistral.ai/v1/ocr"
        headers = {
            "Authorization": f"Bearer {api_key}"
        }
        
        try:
            with open(file_path, "rb") as f:
                files = {
                    "file": (os.path.basename(file_path), f, "application/pdf" if "pdf" in file_type else "image/jpeg")
                }
                data = {
                    "model": "mistral-ocr-latest",
                    "include_image_base64": "true"
                }
                
                response = requests.post(url, headers=headers, files=files, data=data)
                
            if response.status_code != 200:
                logger.error(f"Mistral API Error: {response.text}")
                raise Exception(f"Mistral API returned {response.status_code}: {response.text}")
            
            result = response.json()
            
            # Combine pages into a single markdown string
            markdown_output = ""
            if "pages" in result:
                for page in result["pages"]:
                    markdown_output += page.get("markdown", "") + "\n\n"
            else:
                # Fallback if structure is different
                markdown_output = str(result)
                
            return markdown_output

        except Exception as e:
            logger.error(f"Mistral OCR processing failed: {e}")
            raise e
