# GenAI OCR Chatbot (Mobile)

This project is a mobile application that uses **Mistral-OCR 3** for high-quality document extraction and **Gemini 3.0 Flash** for intelligent Q&A.

## Architecture

- **Backend:** Python (FastAPI)
- **Mobile:** React Native (Expo)
- **AI Services:**
    - Mistral OCR (for text/layout extraction)
    - Gemini Flash (for reasoning and chat)

## Prerequisites

- Python 3.9+
- Node.js & npm/yarn
- Expo CLI (`npm install -g expo-cli`)
- **API Keys:**
    - [Mistral AI API Key](https://console.mistral.ai/) (for OCR)
    - [Google Gemini API Key](https://aistudio.google.com/) (for Chat)

## Setup & Running

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the server:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

### 2. Mobile App Setup

1. Navigate to the mobile directory:
   ```bash
   cd mobile
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo development server:
   ```bash
   npx expo start
   ```
4. Run on a simulator or physical device:
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan the QR code with Expo Go on your phone

## Usage

1. Open the app on your device.
2. Enter your **Mistral API Key** and **Gemini API Key** in the input fields.
3. Tap **"Select & Process Document"** and choose a PDF or Image.
4. Wait for the OCR processing to complete (the document is sent to Mistral).
5. Once processed, you will be navigated to the Chat screen.
6. Ask questions about the document!

## Troubleshooting

- **Connection Error:** Ensure your mobile device and computer are on the same network. Update `API_URL` in `mobile/screens/HomeScreen.js` and `mobile/screens/ChatScreen.js` to your computer's local IP address (e.g., `http://192.168.1.5:8000`) if `localhost` doesn't work (Android requires `10.0.2.2`).
- **OCR Failed:** Verify your Mistral API key has access to OCR features.
- **Chat Error:** Verify your Gemini API key is valid.

## License

MIT
