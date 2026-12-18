"""Minimal RAG: put .txt/.md files in ./docs, then run `python rag.py`."""
from pathlib import Path
import os

from dotenv import load_dotenv
from google import genai
from google.genai import types
import chromadb

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
if not API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing. Add it to the .env file.")

MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

llm = genai.Client(api_key=API_KEY)
db = chromadb.PersistentClient(path="./index")
collection = db.get_or_create_collection("docs")  # uses a local embedding model


def chunk(text, size=800, overlap=150):
    """Split text into overlapping character windows."""
    return [text[i:i + size] for i in range(0, len(text), size - overlap)]


def ingest(folder="docs"):
    for path in Path(folder).rglob("*"):
        if path.suffix.lower() not in {".txt", ".md"}:
            continue
        pieces = chunk(path.read_text(encoding="utf-8", errors="ignore"))
        if not pieces:
            continue
        collection.delete(where={"source": str(path)})  # drop stale chunks
        collection.add(
            ids=[f"{path}-{i}" for i in range(len(pieces))],
            documents=pieces,
            metadatas=[{"source": str(path)}] * len(pieces),
        )


def retrieve(question, k=4):
    result = collection.query(query_texts=[question], n_results=k)
    return list(zip(result["documents"][0], result["metadatas"][0]))

def answer(question):
    hits = retrieve(question)
    context = "\n\n".join(f"[{m['source']}]\n{d}" for d, m in hits)
    reply = llm.models.generate_content(
        model=MODEL,
        contents=f"Context:\n{context}\n\nQuestion: {question}",
        config=types.GenerateContentConfig(
            system_instruction=(
                "Answer using only the provided context and cite the source file. "
                "If the context does not contain the answer, say you don't know."
            ),
        ),
    )
    return reply.text

if __name__ == "__main__":
    ingest()
    if collection.count() == 0:
        raise SystemExit("Add some .txt or .md files to ./docs first.")
    while question := input("\nAsk (blank to quit): ").strip():
        print(answer(question))