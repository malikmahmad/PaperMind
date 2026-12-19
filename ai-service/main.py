import io
import re
import random
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import PyPDF2

# NLP Libraries
from sumy.parsers.plaintext import PlaintextParser
from sumy.nlp.tokenizers import Tokenizer
from sumy.summarizers.lex_rank import LexRankSummarizer
import yake
import textstat
import nltk

app = FastAPI(title="PaperMind AI Service (Local NLP)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DOCUMENT_CACHE = {}

def clean_text(text: str) -> str:
    # Remove excessive newlines and weird spacing
    text = re.sub(r'\n+', '\n', text)
    
    # Remove obvious journal citations like "A , 2018, 6, 7168."
    text = re.sub(r'\b[a-zA-Z\s]*,\s*\d{4}\s*,\s*\d+\s*,\s*\d+\.', '', text)
    
    # Filter out very short noisy lines
    lines = text.split('\n')
    clean_lines = []
    for line in lines:
        if len(line.strip()) < 15 and not re.match(r'^[A-Z]', line.strip()):
            continue
        clean_lines.append(line)
        
    text = " ".join(clean_lines)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def get_document_data(file_path: str):
    if file_path in DOCUMENT_CACHE:
        return DOCUMENT_CACHE[file_path]
    
    try:
        with open(file_path, 'rb') as f:
            pdf_reader = PyPDF2.PdfReader(f)
            full_text = ""
            for page in pdf_reader.pages:
                text = page.extract_text()
                if text:
                    full_text += text + "\n"
        
        full_text = clean_text(full_text)
        sentences = nltk.sent_tokenize(full_text)
        
        # Extract topics
        kw_extractor = yake.KeywordExtractor(lan="en", n=2, dedupLim=0.9, top=15, features=None)
        keywords = kw_extractor.extract_keywords(full_text[:10000])
        bad_words = ["fig", "article", "access", "download", "published", "table", "et al", "http", "online", "license", "copyright"]
        topics = []
        for kw in keywords:
            topic = kw[0].title()
            if not any(bw in topic.lower() for bw in bad_words):
                topics.append(topic)
                if len(topics) >= 4:
                    break
        if not topics:
            topics = ["Research", "Analysis"]
            
        DOCUMENT_CACHE[file_path] = {
            "text": full_text,
            "sentences": sentences,
            "topics": topics
        }
        return DOCUMENT_CACHE[file_path]
    except Exception as e:
        print(f"Failed to read file {file_path}: {e}")
        return None

@app.post("/api/parse")
async def parse_paper(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    # 1. Read PDF
    try:
        pdf_bytes = await file.read()
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(pdf_bytes))
        full_text = ""
        for page in pdf_reader.pages:
            text = page.extract_text()
            if text:
                full_text += text + "\n"
        
        full_text = clean_text(full_text)
        if not full_text:
            raise HTTPException(status_code=400, detail="Could not extract text from PDF")
            
        sentences = nltk.sent_tokenize(full_text)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF reading failed: {str(e)}")

    # 2. Extract Topics using YAKE
    try:
        # Use first 10000 characters to avoid picking up footer noise across all pages
        summary_text = full_text[:10000]
        kw_extractor = yake.KeywordExtractor(lan="en", n=2, dedupLim=0.9, top=15, features=None)
        keywords = kw_extractor.extract_keywords(summary_text)
        
        bad_words = ["fig", "article", "access", "download", "published", "table", "et al", "http", "online", "license", "copyright"]
        topics = []
        for kw in keywords:
            topic = kw[0].title()
            if not any(bw in topic.lower() for bw in bad_words):
                topics.append(topic)
                if len(topics) >= 4:
                    break
        if not topics:
            topics = ["Research", "Analysis"]
    except Exception:
        topics = ["Research", "Analysis", "Science"]

    # 3. Summarization using Sumy (LexRank)
    try:
        # Summarize only the first 8000 characters to skip the heavily-cited sections/references
        parser = PlaintextParser.from_string(full_text[:8000], Tokenizer("english"))
        summarizer = LexRankSummarizer()
        
        # Short Summary (2 sentences)
        short_summary_sentences = summarizer(parser.document, 2)
        short_summary = " ".join([str(s) for s in short_summary_sentences])
        
        # Detailed Summary (5 sentences)
        detailed_summary_sentences = summarizer(parser.document, 5)
        detailed_summary = " ".join([str(s) for s in detailed_summary_sentences])
    except Exception:
        short_summary = "Summary generation failed."
        detailed_summary = "Detailed summary generation failed."

    # 4. Complexity using Textstat
    try:
        reading_level = textstat.text_standard(full_text[:5000], float_output=True)
        # Convert reading level to a 1-10 score (roughly mapping high school to college)
        complexity_score = min(10, max(1, int((reading_level - 5) / 1.5)))
        
        if reading_level > 14:
            reading_difficulty = "Advanced"
        elif reading_level > 10:
            reading_difficulty = "Intermediate"
        else:
            reading_difficulty = "Beginner"
    except Exception:
        complexity_score = 5
        reading_difficulty = "Unknown"

    # 5. Heuristics for Title/Abstract
    title = file.filename.replace('.pdf', '')
    
    # Very basic attempt to find abstract
    abstract_match = re.search(r'(?i)abstract[\s\n:-]+(.*?)(?:\n\n|\n[A-Z]|1\.\s+Introduction)', full_text, re.DOTALL)
    if abstract_match and len(abstract_match.group(1)) > 50:
        abstract = abstract_match.group(1).strip()[:1000] + "..."
    else:
        # Fallback to first few sentences
        abstract = " ".join(sentences[:4])

    return {
        "title": title,
        "authors": ["Extracted from Text"], # Hard to extract accurately without complex models
        "publicationYear": 2024,
        "abstract": abstract,
        "shortSummary": short_summary,
        "detailedSummary": detailed_summary,
        "topics": topics,
        "complexityScore": complexity_score,
        "readingDifficulty": reading_difficulty
    }

class ChatRequest(BaseModel):
    message: str
    paperId: int
    filePath: str = None

# --- Intent → section keyword mapping ---
INTENT_MAP = {
    # findings / results
    "finding":     ["found", "result", "showed", "demonstrate", "reveal", "indicate", "suggest", "conclude", "show", "observ"],
    "findings":    ["found", "result", "showed", "demonstrate", "reveal", "indicate", "suggest", "conclude", "show", "observ"],
    "result":      ["result", "found", "showed", "achieve", "obtain", "yield", "output", "performance"],
    "results":     ["result", "found", "showed", "achieve", "obtain", "yield", "output", "performance"],
    "conclusion":  ["conclude", "conclusion", "summary", "therefore", "thus", "overall", "in summary", "in conclusion"],
    "conclusions": ["conclude", "conclusion", "summary", "therefore", "thus", "overall"],
    # methodology / approach
    "methodology": ["method", "approach", "technique", "algorithm", "framework", "procedure", "implement", "design", "architecture", "propos"],
    "method":      ["method", "approach", "technique", "algorithm", "framework", "procedure", "implement"],
    "methods":     ["method", "approach", "technique", "algorithm", "framework", "procedure", "implement"],
    "approach":    ["approach", "method", "technique", "framework", "propos", "design"],
    "algorithm":   ["algorithm", "model", "network", "architecture", "layer", "train"],
    "model":       ["model", "network", "architecture", "layer", "train", "neural", "deep"],
    # contribution / novelty
    "contribution":["contribut", "novel", "new", "propos", "present", "introduc", "our work", "we propose"],
    "novelty":     ["novel", "new", "first", "propos", "introduc", "innovati"],
    # dataset / experiment
    "dataset":     ["dataset", "data", "corpus", "benchmark", "experiment", "evaluat", "test"],
    "experiment":  ["experiment", "evaluat", "test", "benchmark", "result", "performance", "accuracy"],
    "evaluation":  ["evaluat", "test", "benchmark", "accuracy", "precision", "recall", "f1", "metric"],
    # problem / motivation
    "problem":     ["problem", "challeng", "limitation", "issue", "gap", "motivat", "aim", "goal", "objective"],
    "challenge":   ["challeng", "limitation", "difficult", "problem", "issue", "obstacle"],
    "objective":   ["objective", "goal", "aim", "purpose", "target", "intend"],
    # abstract / summary
    "summary":     ["summary", "abstract", "overview", "introduc", "present", "paper"],
    "abstract":    ["abstract", "overview", "introduc", "this paper", "we present"],
    # future work
    "future":      ["future", "further", "next", "ongoing", "plan", "prospect", "limitation"],
}

def stem_word(word: str) -> str:
    """Very lightweight suffix stemmer — removes common English suffixes."""
    word = word.lower()
    for suffix in ("ations", "ation", "ities", "ity", "ness", "ment", "ings", "ing", "tion", "ed", "ly", "es", "s"):
        if word.endswith(suffix) and len(word) - len(suffix) >= 3:
            return word[: len(word) - len(suffix)]
    return word

STOP_WORDS = {
    "what", "is", "are", "the", "a", "an", "this", "that", "these", "those",
    "paper", "study", "article", "research", "document",
    "saying", "about", "does", "say", "can", "you", "tell", "me", "how",
    "did", "do", "its", "their", "it", "in", "of", "for", "and", "or",
    "with", "by", "to", "from", "on", "at", "as", "was", "were", "has",
    "have", "had", "be", "been", "being", "would", "could", "should",
    "please", "give", "explain", "describe", "summarize", "list",
}

def score_sentence(sentence: str, query_stems: list[str], intent_stems: list[str]) -> float:
    s = sentence.lower()
    score = 0.0
    # Direct query stem hits (high weight)
    for stem in query_stems:
        if stem in s:
            score += 2.0
    # Intent-expanded stems (medium weight)
    for stem in intent_stems:
        if stem in s:
            score += 1.0
    # Boost longer, information-dense sentences (avoid 1-word fragments)
    words = len(sentence.split())
    if 10 <= words <= 60:
        score += 0.5
    elif words < 5:
        score -= 2.0
    return score

import wikipediaapi

# ── Wikipedia client (used as general-knowledge fallback) ──────────────────
_wiki = wikipediaapi.Wikipedia(
    language="en",
    user_agent="ResearchAI/1.0 (local NLP assistant)"
)

# ── Hardcoded conversational replies ──────────────────────────────────────
GREETINGS = re.compile(
    r"^(hi+|hello+|hey+|howdy|greetings|good\s*(morning|evening|afternoon|day))[!?.]*$",
    re.I,
)
THANKS = re.compile(r"^(thanks?|thank\s+you|thx|ty|appreciate)[!.,\s\w]*$", re.I)
HOW_ARE_YOU = re.compile(r"(how are you|how r u|how do you do|you good|you okay)", re.I)
WHO_ARE_YOU = re.compile(r"(who are you|what are you|your name|tell me about yourself)", re.I)
WHAT_CAN_YOU = re.compile(r"(what can you|what do you (do|know)|your (abilities|features|capabilities))", re.I)

def _paper_overview(doc_data: dict) -> str:
    topics = ", ".join(doc_data.get("topics", []))
    first = doc_data["sentences"][0] if doc_data.get("sentences") else ""
    return (
        f"This paper is about: **{topics}**.\n\n"
        f"Opening line: \"{first}\"\n\n"
        f"You can ask me about its methodology, findings, results, dataset, contributions, limitations, or future work."
    )

def _is_paper_question(message_lower: str, query_words: list) -> bool:
    """Return True if the question is clearly about the uploaded paper."""
    paper_signals = {
        "paper", "study", "research", "article", "author", "finding", "findings",
        "methodology", "result", "results", "conclusion", "conclusions", "abstract",
        "dataset", "experiment", "model", "approach", "contribution", "limitation",
        "future", "objective", "hypothesis", "analysis", "figure", "table",
        "algorithm", "architecture", "accuracy", "performance", "evaluation",
    }
    return bool(paper_signals.intersection(set(query_words) | set(message_lower.split())))

def _wiki_answer(query: str) -> str | None:
    """Try to get a 2-sentence Wikipedia summary for a general topic."""
    try:
        page = _wiki.page(query)
        if page.exists():
            # Return first 2 sentences of the summary
            summary_sentences = re.split(r'(?<=[.!?])\s+', page.summary.strip())
            snippet = " ".join(summary_sentences[:2])
            return f"{snippet}\n\n*(Source: Wikipedia — '{page.title}')*"
    except Exception:
        pass
    return None

@app.post("/api/chat")
async def chat_with_paper(request: ChatRequest):
    msg = request.message.strip()
    msg_lower = msg.lower()

    # ── Tier 0: Pure conversational responses ─────────────────────────────
    if GREETINGS.match(msg_lower):
        return {"reply": "Hello! 👋 I'm your AI Research Assistant. I can answer questions about this paper, explain concepts, or look up general knowledge. What would you like to know?"}

    if HOW_ARE_YOU.search(msg_lower):
        return {"reply": "I'm running great and ready to help! Ask me anything — about this paper, a concept, a topic, or just chat. 😊"}

    if THANKS.match(msg_lower):
        return {"reply": "You're welcome! Feel free to ask anything else about the paper or any topic you're curious about."}

    if WHO_ARE_YOU.search(msg_lower):
        return {"reply": "I'm PaperMind — a local AI assistant. I can answer questions about uploaded research papers, explain scientific concepts, and fetch general knowledge from Wikipedia. No cloud, no subscription — everything runs on your machine."}

    if WHAT_CAN_YOU.search(msg_lower):
        return {"reply": (
            "Here's what I can do:\n\n"
            "📄 **Paper questions** — findings, methodology, results, dataset, conclusions, limitations\n"
            "🧠 **Concept explanations** — 'What is a neural network?' / 'Explain transformer architecture'\n"
            "🌐 **General knowledge** — anything from history to science to technology\n"
            "💬 **Just chat** — ask me anything!\n\n"
            "Try: 'What are the main findings?' or 'What is ResNet?'"
        )}

    # ── Load paper data if available ──────────────────────────────────────
    doc_data = None
    if request.filePath:
        doc_data = get_document_data(request.filePath)

    # ── Tier 0b: "what is this / about this paper" ───────────────────────
    ABOUT_PAPER = re.compile(
        r"^(what\s+is\s+(this|it)|tell\s+me\s+about\s+(this|it|the\s+paper)|"
        r"(summarize|overview|about\s+this|what('s|\s+is)\s+the\s+paper)[\s\w]*)[\?!.]*$",
        re.I,
    )
    if ABOUT_PAPER.match(msg_lower):
        if doc_data:
            return {"reply": _paper_overview(doc_data)}
        return {"reply": "No paper is loaded yet. Please upload a PDF first, then ask me about it."}

    # ── Extract query words ───────────────────────────────────────────────
    raw_words = re.findall(r"[a-zA-Z']+", msg_lower)
    query_words = [w for w in raw_words if w not in STOP_WORDS and len(w) > 2]

    # ── Tier 1: Search the paper (if loaded and question seems paper-related)
    paper_answer = None
    if doc_data and query_words:
        sentences = doc_data["sentences"]
        query_stems = [stem_word(w) for w in query_words]

        intent_stems = []
        for w in query_words:
            for key in (w, stem_word(w)):
                if key in INTENT_MAP:
                    intent_stems.extend(INTENT_MAP[key])
        intent_stems = list(set(intent_stems))

        scored = []
        for sent in sentences:
            s = score_sentence(sent, query_stems, intent_stems)
            if s > 0:
                scored.append((s, sent))

        if not scored:
            for sent in sentences:
                hits = sum(1 for w in query_words if w in sent.lower())
                if hits:
                    scored.append((hits, sent))

        scored.sort(key=lambda x: x[0], reverse=True)

        if scored:
            seen = set()
            top_sentences = []
            for _, sent in scored:
                norm = sent.strip()
                if norm not in seen and len(norm) > 20:
                    seen.add(norm)
                    top_sentences.append(norm)
                if len(top_sentences) >= 3:
                    break

            if top_sentences:
                answer_text = " ".join(top_sentences)
                if any(w in msg_lower for w in ("finding", "findings", "result", "results", "conclude", "conclusion")):
                    prefix = "Based on the paper's findings"
                elif any(w in msg_lower for w in ("method", "methodology", "approach", "how", "algorithm", "technique")):
                    prefix = "Regarding the methodology"
                elif any(w in msg_lower for w in ("dataset", "data", "experiment", "evaluat")):
                    prefix = "On the experimental setup"
                elif any(w in msg_lower for w in ("contribut", "novelty", "new", "propos")):
                    prefix = "The paper's key contribution"
                elif any(w in msg_lower for w in ("future", "limitation", "further")):
                    prefix = "On future directions"
                elif any(w in msg_lower for w in ("abstract", "summary", "overview")):
                    prefix = "In summary"
                else:
                    prefix = "According to the paper"
                paper_answer = f"{prefix}: {answer_text}"

        # If paper gave a confident answer (score > threshold), return it directly
        if paper_answer and scored[0][0] >= 2.0 and _is_paper_question(msg_lower, query_words):
            return {"reply": paper_answer}

    # ── Tier 2: Wikipedia general knowledge ──────────────────────────────
    # Build the best search query from the message
    wiki_query = " ".join(query_words[:5]) if query_words else msg
    wiki_result = _wiki_answer(wiki_query)

    if wiki_result:
        # If we also have a paper answer, append it as extra context
        if paper_answer:
            return {"reply": f"{wiki_result}\n\n---\n📄 **Also found in this paper:** {paper_answer}"}
        return {"reply": wiki_result}

    # ── Tier 3: Return paper answer if Wikipedia found nothing ────────────
    if paper_answer:
        return {"reply": paper_answer}

    # ── Tier 4: Total fallback ────────────────────────────────────────────
    if not query_words:
        if doc_data:
            return {"reply": _paper_overview(doc_data)}
        return {"reply": "I'm not sure what you mean. Try asking about the paper's findings, methodology, or any topic you're curious about!"}

    return {"reply": (
        f"I couldn't find information about \"{msg}\" in the paper or on Wikipedia. "
        f"Try rephrasing, or ask about the paper's methodology, findings, results, or conclusions."
    )}

@app.get("/api/flashcards/{paper_id}")
async def generate_flashcards(paper_id: int, filePath: str = None):
    if not filePath:
        return [{"front": "Error", "back": "Document path not provided."}]
        
    doc_data = get_document_data(filePath)
    if not doc_data:
        return [{"front": "Error", "back": "Could not read the document."}]
        
    sentences = doc_data["sentences"]
    topics = doc_data["topics"]
        
    flashcards = []
    for topic in topics[:3]:
        # Find a sentence containing the topic to use as the back of the flashcard
        for sentence in sentences:
            if topic.lower() in sentence.lower():
                flashcards.append({
                    "front": f"What does the paper say about '{topic}'?",
                    "back": sentence
                })
                break
                
    if not flashcards:
        flashcards = [
            {"front": "Key point", "back": sentences[0] if sentences else "No data."}
        ]
        
    return flashcards

class CompareRequest(BaseModel):
    paper1_title: str
    paper2_title: str

@app.post("/api/compare")
async def compare_papers(request: CompareRequest):
    return {
        "similarityScore": 50,
        "methodologyDifferences": f"Comparison between '{request.paper1_title}' and '{request.paper2_title}' requires full text analysis.",
        "resultsComparison": "N/A",
        "conclusion": "To compare accurately, both texts need to be evaluated simultaneously."
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
