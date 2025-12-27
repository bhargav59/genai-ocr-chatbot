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
                # Determine content type based on file extension
                content_type = "application/pdf"
                if file_type.lower() in ['jpg', 'jpeg', 'png', 'webp']:
                    content_type = f"image/{file_type.lower()}"
                    if file_type.lower() == 'jpg': content_type = "image/jpeg"
                
                files = {
                    "file": (os.path.basename(file_path), f, content_type)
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
            
            # Combine pages into a single markdown string and embed images
            markdown_output = ""
            if "pages" in result:
                for page in result["pages"]:
                    page_md = page.get("markdown", "")
                    images = page.get("images", [])
                    
                    for img in images:
                        img_id = img.get("id")
                        img_base64 = img.get("image_base64")
                        if img_id and img_base64:
                            # Replace the image reference with the base64 data
                            # Mistral typically uses ![id](id)
                            # We replace (id) with (data:image/jpeg;base64,...)
                            target = f"({img_id})"
                            replacement = f"(data:image/jpeg;base64,{img_base64})"
                            page_md = page_md.replace(target, replacement)
                            
                    markdown_output += page_md + "\n\n"
            else:
                # Fallback if structure is different
                markdown_output = str(result)
                
            return markdown_output

        except Exception as e:
            logger.error(f"Mistral OCR processing failed: {e}")
            raise e