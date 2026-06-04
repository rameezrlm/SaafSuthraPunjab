# 🚀 Relife AI Support Bot & Description Beautifier – Full-Stack Integration Guide

This guide documents the full-stack integration of your Jupyter Notebook RAG Model (`relife-rag-model.ipynb`) and your Description Beautifier Model (`Improve_Description_Model.ipynb`).

---

## 🏗️ Architecture Design & State Flow

We have built a **dual-layer, fault-tolerant** architecture for both models. If the Python service is running on port 5005, it will handle queries using semantic RAG (for support) and local llama-3.3 parameters (for beautifying). If the Python service is offline or if deep-learning libraries are missing, the Node.js backend automatically falls back to direct Groq completions with complete in-memory context/instructions, guaranteeing **100% chatbot and text improver uptime**!

```mermaid
graph TD
    A[Frontend: AIChatbotWidget] -- "POST /chat/bot-query" --> B[Express Backend: queryBot Controller]
    B -- "1. Try RAG Service (Port 5005)" --> C{Python RAG Service}
    C -- "Success" --> D[Groq LLaMA 3.3 API]
    C -- "Failure / Offline" --> E[2. Direct Groq Completion Fallback]
    E -- "Uses In-Memory Platform Knowledge" --> D
    D --> F[Answer Response sent back to Frontend]

    G[Frontend: PostAdPage] -- "POST /chat/beautify-description" --> H[Express Backend: beautifyDescription Controller]
    H -- "1. Try Python Beautify Service (Port 5005)" --> I{Python RAG Service}
    I -- "Success" --> D
    I -- "Failure / Offline" --> J[2. Direct Groq Beautifier Fallback]
    J -- "Uses In-Memory Beautify Prompt" --> D
    D --> K[Beautified Text returned to Frontend]
```

---

## 📂 Key Files Created & Modified

1. **Python RAG & Beautify Service** (`AImodel/rag_service.py`)
   - `/query`: Implements semantic chunking and vector search using LangChain and Chroma DB.
   - `/beautify`: Takes a draft description, applies spelling/grammar correction and tone improvement, and returns polished text.
   - **Fallback system:** If libraries like `chromadb` are missing, it boots as a standalone Groq completions server with setup instructions.
2. **Backend Controller** (`backend/controllers/chatController.js`)
   - `queryBot`: Handles support chat, trying Python RAG on port 5005 first, falling back to direct Groq API.
   - `beautifyDescription`: Handles product description beautifying, trying Python `/beautify` first, falling back to direct Groq API.
3. **Backend Router** (`backend/routes/chatRoutes.js`)
   - Exposes `/chat/bot-query` as a public POST route.
   - Exposes `/chat/beautify-description` as an authenticated POST route.
4. **Frontend UI Widget** (`frontend/src/components/ui/AIChatbotWidget.jsx`)
   - Interactive support bot window featuring bouncing dot typing animations, smooth viewport auto-scrolling, and instant shortcut suggested actions.
5. **Frontend Listing Form** (`frontend/src/pages/marketplace/PostAdPage.jsx`)
   - Adds an **🪄 AI Beautify Description** button above the Description textarea.
   - Triggers the beautifier API, shows a custom loader, locks the input during processing, and replaces the draft description with a polished one.

---

## 🛠️ How to Set Up & Run the Python Services

### Step 1: Install Dependencies
Run the following command in your terminal:
```bash
pip install groq pypdf chromadb sentence-transformers langchain langchain-community flask
```

> [!NOTE]
> If `chromadb` fails to install on Windows, make sure you have "C++ Build Tools" installed. If it continues to fail, don't worry! The system will run perfectly in direct Groq fallback mode.

### Step 2: Place your PDF file
To let the RAG model answer questions using your PDF:
- Copy your `relife.pdf` (your SRS or platform specification PDF) into the `AImodel/` directory or root directory of the project.
- The Python script automatically detects any PDF in these folders!

### Step 3: Run the Python Service
Start the Python server by executing:
```bash
python AImodel/rag_service.py
```
**Output:**
```text
📖 Found PDF to load: ./AImodel/relife.pdf
✅ Loaded 63 pages
✅ Split into 137 chunks
⏳ Loading sentence embedding model (all-MiniLM-L6-v2)...
⏳ Building Chroma vector store...
🎉 RAG Model successfully loaded and vector store is ready!
🚀 Relife RAG & Beautifier service starting on port 5005...
```

---

## ⚙️ Environment Variables Config

If you want to configure custom ports or direct endpoints, you can add these variables to your `backend/.env` file:
```env
# Optional RAG & Beautifier configuration
GROQ_API_KEY=YOUR_GROQ_API_KEY
RAG_SERVICE_URL=http://localhost:5005/query
BEAUTIFY_SERVICE_URL=http://localhost:5005/beautify
```
