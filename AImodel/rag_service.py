import os
import glob
import sys
from flask import Flask, request, jsonify

app = Flask(__name__)

# Config
GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "YOUR_GROQ_API_KEY")

try:
    from groq import Groq
    groq_client = Groq(api_key=GROQ_API_KEY)
except ImportError:
    import urllib.request
    import json
    groq_client = None
    print("⚠️ 'groq' package not found. Will use standard HTTP requests to Groq API.")

# Try to import RAG dependencies
rag_available = False
retriever = None
vectorstore = None

try:
    from langchain_community.document_loaders import PyPDFLoader
    from langchain_text_splitters import RecursiveCharacterTextSplitter
    from langchain_community.embeddings import HuggingFaceEmbeddings
    from langchain_community.vectorstores import Chroma
    rag_available = True
except ImportError as e:
    print(f"⚠️ RAG dependencies missing: {e}")
    print("👉 To enable PDF-based RAG, please run: pip install groq pypdf chromadb sentence-transformers langchain langchain-community")
    print("ℹ️ Falling back to direct Groq LLM Agent with Relife knowledge base.")

def init_rag():
    global retriever, vectorstore
    if not rag_available:
        return
    try:
        # Search for any PDF file in AImodel/ or root
        pdf_files = glob.glob("./AImodel/*.pdf") + glob.glob("./*.pdf")
        if not pdf_files:
            print("⚠️ No PDF file found in AImodel/ or root directory. Please place 'relife.pdf' in the AImodel folder to enable PDF RAG.")
            return

        pdf_path = pdf_files[0]
        print(f"📖 Found PDF to load: {pdf_path}")
        
        loader = PyPDFLoader(pdf_path)
        pages = loader.load()
        print(f"✅ Loaded {len(pages)} pages")

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=50,
            separators=["\n\n", "\n", " ", ""]
        )
        chunks = splitter.split_documents(pages)
        print(f"✅ Split into {len(chunks)} chunks")

        print("⏳ Loading sentence embedding model (all-MiniLM-L6-v2)...")
        embedding_model = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )

        print("⏳ Building Chroma vector store...")
        vectorstore = Chroma.from_documents(
            documents=chunks,
            embedding=embedding_model,
            persist_directory="./chroma_db"
        )
        retriever = vectorstore.as_retriever(search_kwargs={"k": 4})
        print("🎉 RAG Model successfully loaded and vector store is ready!")
    except Exception as ex:
        print(f"❌ Error during RAG initialization: {ex}")

# Rich fallback knowledge base about Relife to use when PDF is not yet loaded
RELIFE_KB = """
Relife is Pakistan's leading circular economy platform that enables users to Buy, Sell, and Donate pre-loved items, reducing landfill waste and supporting underprivileged communities through verified NGO partnerships.

Key features and guidelines of Relife:
1. Posting Ads:
   - Users can post up to 10 free active listings.
   - To post a new ad, tap the "+ Sell" button, select a category, fill details, add photos, and publish.
   - Ads remain active for 60 days before requiring renewal.
2. Safety & Security:
   - For safe transactions, users should meet in public places (e.g. malls or cafes) and bring a friend.
   - Avoid sharing OTPs, passwords, or bank PINs.
   - Report suspicious users using the in-app "Report" option.
3. Featured Ads & Packages:
   - Featured listings appear at the top of search results and category pages.
   - Starter business package costs PKR 999/month (5 featured slots).
   - Professional business package costs PKR 2499/month (15 featured slots + analytics).
4. Relife Car Inspections:
   - Certified mechanics inspect vehicles and provide a 150-point report within 24 hours.
   - Book an inspection by clicking "Book Inspection" on any car listing and paying PKR 1,500 online.
5. Boosting Ads:
   - "Boost to Top" pins an ad to the top of its category.
   - Pricing: 1 Day = PKR 99, 3 Days = PKR 249, 7 Days = PKR 499.
6. Chat & Communication:
   - Users can chat directly via the in-app chat.
   - Block offensive users via the chat menu.
"""

def query_groq_api(system_prompt, user_message):
    if groq_client:
        response = groq_client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user",   "content": user_message}
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.2
        )
        return response.choices[0].message.content
    else:
        # Fallback to direct HTTP request using urllib (no external dependencies required)
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        data = {
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user",   "content": user_message}
            ],
            "model": "llama-3.3-70b-versatile",
            "temperature": 0.2
        }
        req = urllib.request.Request(
            url, 
            data=json.dumps(data).encode("utf-8"), 
            headers=headers,
            method="POST"
        )
        with urllib.request.urlopen(req) as res:
            res_data = json.loads(res.read().decode("utf-8"))
            return res_data["choices"][0]["message"]["content"]

@app.route("/query", methods=["POST"])
def handle_query():
    global retriever
    try:
        data = request.json or {}
        question = data.get("question", "")
        if not question:
            return jsonify({"success": False, "message": "Question required"}), 400

        context = ""
        sources = []

        if retriever is not None:
            try:
                relevant_docs = retriever.invoke(question)
                context = "\n\n".join([doc.page_content for doc in relevant_docs])
                sources = [doc.metadata.get("page", 0) + 1 for doc in relevant_docs]
                print(f"🔍 Context retrieved from PDF pages {sources}")
            except Exception as e:
                print(f"⚠️ Error retrieving from vector store: {e}")

        # Fallback context if no PDF context was retrieved or retriever is inactive
        if not context:
            context = RELIFE_KB

        system_prompt = """You are Relife Bot, a highly intelligent and friendly AI assistant for the Relife platform.
Your mission is to help users understand how to use Relife (Pakistan's leading circular economy and marketplace platform).
Provide helpful, concise, and professional answers. If the answer is related to circular economy, circularity, safety, listing items, buying, selling, or NGO donations on Relife, answer nicely using the context. Keep your responses clear, structured, and under 3-4 sentences when possible.
"""

        user_message = f"""Context:
---
{context}
---

Question: {question}"""

        print(f"💬 Asking Relife Bot: {question}")
        answer = query_groq_api(system_prompt, user_message)

        return jsonify({
            "success": True,
            "answer": answer,
            "sources": sources
        })
    except Exception as e:
        print(f"❌ Error during query: {e}")
        return jsonify({"success": False, "message": str(e)}), 500

@app.route("/beautify", methods=["POST"])
def handle_beautify():
    try:
        data = request.json or {}
        text = data.get("text", "")
        if not text:
            return jsonify({"success": False, "message": "Text required"}), 400

        system_prompt = "You are a professional product description improver."
        user_message = f"""Your task:
- Fix spelling mistakes
- Improve grammar
- Make the sentence clean and professional
- Keep the original meaning
- Make it suitable for marketplace listings

User Input:
"{text}"

Only return the improved sentence."""

        print(f"🪄 Beautifying description using Groq: {text[:50]}...")
        improved = query_groq_api(system_prompt, user_message)
        # Strip outer quotes that LLaMA often wraps the text in
        improved = improved.strip('"').strip("'")
        
        return jsonify({
            "success": True,
            "improved": improved
        })
    except Exception as e:
        print(f"❌ Error during description beautification: {e}")
        return jsonify({"success": False, "message": str(e)}), 500

@app.route("/status", methods=["GET"])
def handle_status():
    return jsonify({
        "success": True,
        "rag_available": rag_available,
        "pdf_loaded": retriever is not None
    })

if __name__ == "__main__":
    init_rag()
    # Run on port 5005
    port = int(os.environ.get("PORT", 5005))
    print(f"🚀 Relife RAG service starting on port {port}...")
    app.run(port=port, host="0.0.0.0", debug=False)
