import google.generativeai as genai
import logging

logger = logging.getLogger(__name__)

class LLMClient:
    def __init__(self):
        pass

    def generate_chat_response(self, document_context: str, user_query: str, api_key: str):
        """
        Generates a response using Gemini 3.0 Flash (currently using 2.0-flash-exp as proxy).
        """
        if not api_key:
            return "Error: Gemini API Key is missing."

        try:
            genai.configure(api_key=api_key)
            # PRD specifies Gemini 3.0 Flash. Using 2.0 Flash Experimental as the latest available.
            model_name = 'gemini-2.0-flash-exp' 
            model = genai.GenerativeModel(model_name)

            prompt = f"""
You are an intelligent assistant capable of analyzing documents.
Below is the content extracted from a document:

--- START OF DOCUMENT ---
{document_context}
--- END OF DOCUMENT ---

User Question: {user_query}

Answer the user's question based strictly on the document content provided above. If the answer is not in the document, say so.
"""
            logger.info(f"Sending request to Gemini ({model_name})...")
            response = model.generate_content(prompt)
            return response.text
            
        except Exception as e:
            logger.error(f"Error communicating with Gemini: {e}")
            return f"Error: {str(e)}"
