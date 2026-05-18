from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
from dotenv import load_dotenv
import os, io, re
import pytesseract
from PIL import Image
import PyPDF2
from docx import Document as DocxDocument
from fastapi.staticfiles import StaticFiles

# ================= ENV =================

load_dotenv()

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
client = Groq(api_key=GROQ_API_KEY)

# ================= APP =================

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================= LEGAL KEYWORDS =================

LEGAL_KEYWORDS = {
    "english": [
        "agreement", "contract", "deed", "whereas", "hereby", "herein",
        "party", "parties", "clause", "section", "article", "provision",
        "obligation", "liability", "indemnity", "covenant", "undertaking",
        "guarantee", "assurance", "binding", "enforceable", "terms and conditions",
        "jurisdiction", "arbitration", "court", "tribunal", "litigation",
        "plaintiff", "defendant", "petitioner", "respondent",
        "affidavit", "testimony", "evidence", "witness", "oath",
        "summons", "notice", "legal notice", "hearing", "proceedings",
        "will", "testament", "lease", "mortgage", "bond",
        "power of attorney", "rental agreement", "employment contract", "employee contract",
        "sale deed", "partnership deed", "promissory note",
        "gift deed", "trust deed", "settlement deed",
        "memorandum of understanding", "mou",
        "non disclosure agreement", "nda",
        "service agreement", "consultancy agreement",
        "franchise agreement", "shareholder agreement",
        "loan agreement", "guarantee deed",
        "registry", "stamp paper", "lease deed", "sale agreement",
        "property transfer", "ownership", "possession", "title",
        "mutation", "land record", "property tax", "heirship", "inheritance", "deceased",
        "company act", "board resolution", "share certificate",
        "articles of association", "memorandum of association",
        "incorporation", "partnership", "sole proprietorship",
        "business registration", "ntn", "strn",
        "cheque", "pay order", "bank guarantee", "letter of credit",
        "loan", "installment", "markup", "interest",
        "default", "recovery", "seizure",
        "ordinance", "act", "constitution", "penal code", "ppc", "crpc", "cpc",
        "high court", "supreme court", "sessions court", "civil court",
        "family court", "banking court", "accountability court",
        "fbr", "nadra", "secp",
        "nikahnama", "marriage contract", "divorce", "talaq",
        "khula", "maintenance", "dowry", "mehr", "custody",
        "fir", "complaint", "investigation", "charge sheet",
        "remand", "bail", "warrant", "arrest",
        "notwithstanding", "pursuant", "aforesaid", "aforementioned",
        "executed", "attested", "notarized", "registered", "stamped",
        "rights", "duties", "obligations", "responsibilities",
        "entitlement", "privilege", "waiver", "consent",
        "stamp duty", "registration fee", "notary", "notary public",
        "sub registrar", "registrar office",
        "tenant", "landlord", "lessor", "lessee", "vendor", "purchaser",
        "employer", "termination",
        "breach", "penalty", "compensation", "damages",
    ],

    "urdu": [
        "معاہدہ", "معاہدے", "دستاویز", "دستاویزات", "قانونی",
        "فریق", "فریقین", "شق", "شقیں", "دفعہ", "دفعات",
        "ذمہ داری", "پابندی", "ضمانت", "تعمیل",
        "عدالت", "وکیل", "جج", "قاضی", "گواہ", "گواہی",
        "ثبوت", "شہادت", "حلف", "حلفیہ", "بیان",
        "مدعی", "مدعا علیہ", "درخواست گزار", "جواب دہندہ",
        "اقرارنامہ", "کرایہ نامہ", "بیع نامہ", "ہبہ نامہ",
        "وصیت نامہ", "مختار نامہ", "شراکت نامہ", "ضمانت نامہ",
        "رہن نامہ", "اجارہ نامہ", "نکاح نامہ", "طلاق نامہ",
        "خلع نامہ", "مہر نامہ",
        "ملکیت", "قبضہ", "منتقلی", "رجسٹری", "پٹہ",
        "پراپرٹی", "زمین", "پلاٹ", "مکان", "دکان",
        "وراثت", "حصہ", "تقسیم",
        "درخواست", "استدعا", "مقدمہ", "دعویٰ", "فیصلہ", "حکم",
        "اپیل", "عرضی", "نوٹس", "طلبی", "پیشی",
        "سماعت", "کارروائی", "تحقیقات",
        "آئین", "قانون", "ضابطہ", "ترمیم", "آرڈیننس",
        "سپریم کورٹ", "ہائی کورٹ", "سول کورٹ", "سیشن کورٹ",
        "خاندانی عدالت", "بینکنگ کورٹ",
        "نادرا", "ایف بی آر", "ایس ای سی پی",
        "رقم", "ادائیگی", "قسط", "جرمانہ", "معاوضہ",
        "تاوان", "نقصان", "سود", "مارک اپ",
        "قرض", "ضمانت",
        "قبول", "منسوخ", "ختم", "نافذ", "لاگو",
        "عدم تعمیل", "خلاف ورزی", "خلاف قانون",
        "اسٹامپ پیپر", "اسٹامپ ڈیوٹی", "رجسٹریشن فیس",
        "نوٹری", "نوٹری پبلک", "سب رجسٹرار",
        "ملازمت", "کنٹریکٹ", "آجر", "ملازم", "سروس معاہدہ",
        "تنخواہ", "برطرفی", "معطلی",
        "کرایہ دار", "مالک", "خریدار", "فروخت کنندہ"
    ]
}

# ================= LEGAL DOCUMENT TITLES =================

LEGAL_TITLES = [
    "power of attorney", "general power of attorney", "special power of attorney",
    "affidavit", "sworn statement", "statutory declaration",
    "rental agreement", "rent agreement", "lease agreement", "lease deed",
    "sale deed", "sale agreement", "agreement to sell",
    "gift deed", "trust deed", "mortgage deed",
    "partnership deed", "partnership agreement",
    "employment contract", "service agreement", "consultancy agreement",
    "non disclosure agreement", "nda", "memorandum of understanding", "mou",
    "shareholder agreement", "franchise agreement", "loan agreement",
    "promissory note", "guarantee deed", "indemnity bond",
    "will", "last will and testament",
    "court order", "legal notice", "demand notice",
    "memorandum of association", "articles of association",
    "board resolution", "share certificate",
    "nikahnama", "marriage contract", "divorce deed", "khula deed",
    "settlement agreement", "settlement deed",
    "surety bond", "bail bond",
    "اقرارنامہ", "مختار نامہ", "وکالت نامہ",
    "کرایہ نامہ", "بیع نامہ", "ہبہ نامہ",
    "وصیت نامہ", "شراکت نامہ", "ضمانت نامہ",
    "رہن نامہ", "اجارہ نامہ", "نکاح نامہ",
    "طلاق نامہ", "خلع نامہ", "حلف نامہ",
]

def has_legal_title(text: str) -> bool:
    header = text[:300].lower()
    full   = text.lower()
    for title in LEGAL_TITLES:
        if title in header or title in full[:500]:
            return True
    return False


def is_template_document(text: str) -> bool:
    dot_placeholders = len(re.findall(r'\.{3,}', text))
    line_placeholders = len(re.findall(r'_{3,}', text))
    return (dot_placeholders + line_placeholders) >= 3


# ================= IMAGE QUALITY PRE-CHECK =================

def image_has_sufficient_text(data, ext):
    if ext not in ["jpg", "jpeg", "png"]:
        return True

    try:
        img = Image.open(io.BytesIO(data))
        raw = pytesseract.image_to_string(img, lang="eng+urd")
        words = [w for w in raw.split() if len(w) > 2]
        return len(words) >= 8
    except:
        return False

# ================= NLP SCORING =================

def keyword_score(text: str) -> int:
    text_lower = text.lower()
    score = 0
    for lang_keywords in LEGAL_KEYWORDS.values():
        for keyword in lang_keywords:
            if keyword in text_lower:
                score += 1
    return score


def structure_score(text: str) -> int:
    patterns = [
        r"\bwhereas\b",
        r"\bhereby\b",
        r"\bshall\b",
        r"clause\s*\d+",
        r"section\s*\d+",
        r"article\s*\d+",
        r"\bsigned\s+by\b",
        r"\bin\s+witness\s+whereof\b",
        r"\bthis\s+agreement\b",
        r"\bthis\s+deed\b",
        r"\bthis\s+contract\b",
        r"\bthe\s+parties\s+agree\b",
        r"\bterm(s)?\s+and\s+condition(s)?\b",
        r"\bstamp\s+paper\b",
        r"\bnotary\s+public\b",
        r"\battested\s+by\b",
        r"فریق",
        r"دستخط",
        r"شق\s*\d+",
        r"دفعہ\s*\d+",
    ]
    score = 0
    for p in patterns:
        if re.search(p, text, re.IGNORECASE):
            score += 1
    return score

# ================= LLM VERIFICATION =================

def llm_verify(text: str) -> bool:
    prompt = f"""You are a strict legal document classifier.

Your job: determine if the provided text is from a genuine LEGAL document 
(contract, deed, agreement, court order, affidavit, legal notice, etc.).

REJECT if the text is:
- A signature page only (just names, signatures, dates — no legal clauses)
- A blank or nearly blank page
- A general letter or email (not a formal legal instrument)
- Random text, receipts, invoices, or non-legal content
- Too short or fragmented to be a legal document

ACCEPT only if the text contains actual legal clauses, obligations, 
rights, or formal legal language typical of a legal instrument.

Respond ONLY with valid JSON, no explanation:
{{"is_legal": true}} or {{"is_legal": false}}

TEXT TO CLASSIFY:
\"\"\"
{text[:3000]}
\"\"\"
"""

    try:
        res = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0
        )
        out = res.choices[0].message.content.strip().lower()
        match = re.search(r'"is_legal"\s*:\s*(true|false)', out)
        if match:
            return match.group(1) == "true"
        return False
    except:
        return False

# ================= HYBRID DETECTION =================

def is_legal_document(text: str) -> bool:
    if has_legal_title(text):
        return True

    k = keyword_score(text)
    s = structure_score(text)

    if k >= 5 and s >= 2:
        return True
    if k >= 3 and s >= 1:
        return True
    if k >= 3:
        return llm_verify(text)
    if k >= 1:
        return llm_verify(text)

    return False

# ================= URDU ERROR MESSAGES =================

def get_error_message(key: str, language: str, ext: str = "") -> str:
    messages = {
        "unsupported_file": {
            "english": f"❌ Unsupported file type '.{ext}'. Allowed: PDF, DOCX, TXT, JPG, PNG",
            "urdu": f"❌ فائل کی قسم '.{ext}' قابل قبول نہیں۔ صرف یہ فارمیٹ قبول ہیں: PDF، DOCX، TXT، JPG، PNG"
        },
        "insufficient_image_text": {
            "english": "❌ This image does not contain enough text. It may be a signature page, blank page, or unclear scan. Please upload a clearer image",
            "urdu": "❌ اس تصویر میں کافی متن موجود نہیں۔ یہ صرف دستخط کا صفحہ، خالی صفحہ یا غیر واضح اسکین ہو سکتا ہے۔ براہ کرم واضح تصویر اپلوڈ کریں"
        },
        "insufficient_text": {
            "english": "❌ Could not extract enough text from this file. Please ensure the document is clear and readable",
            "urdu": "❌ اس فائل سے کافی متن نہیں نکالا جا سکا۔ براہ کرم یقینی بنائیں کہ دستاویز واضح اور پڑھنے کے قابل ہے"
        },
        "not_legal": {
            "english": "❌ This does not appear to be a legal document. Please upload a legal document",
            "urdu": "❌ یہ قانونی دستاویز نہیں لگتی۔ براہ کرم کوئی قانونی دستاویز اپلوڈ کریں"
        },
        "unexpected_error": {
            "english": "❌ An unexpected error occurred",
            "urdu": "❌ ایک غیر متوقع خرابی پیش آئی"
        }
    }
    lang = language if language in ("english", "urdu") else "english"
    return messages.get(key, {}).get(lang, messages.get(key, {}).get("english", "❌ Error"))

# ================= AI ANALYSIS =================

def analyze(text: str, language: str) -> str:
    system = (
        "You are a legal document analyst. "
        "Give a clear summary and key points in simple language. "
        "Also flag any concerning clauses the user should be aware of."
    )

    if language == "urdu":
        user = f"""اس دستاویز کو آسان اردو میں سمجھائیں۔ آپ کا جواب بالکل اس فارمیٹ میں ہونا چاہیے:

**خلاصہ**
یہاں دستاویز کا مختصر خلاصہ لکھیں۔

**اہم حقوق اور ذمہ داریاں**
- پہلا نکتہ
- دوسرا نکتہ
- تیسرا نکتہ

**قابلِ توجہ شقیں**
- پہلی تشویشناک بات
- دوسری تشویشناک بات

ہر heading اپنی علیحدہ لائن پر ہو اور bold ہو۔ heading کے بعد فوری متن اسی لائن پر نہ لکھیں۔

دستاویز:
{text[:4000]}"""
    else:
        user = f"""Explain this legal document in simple terms using EXACTLY this format:

**Summary**
Write a brief summary here.

**Key Obligations & Rights**
- First point
- Second point
- Third point

**Red Flags / Important Clauses**
- First concern
- Second concern

Each heading must be on its own separate line and bold. Never write content on the same line as a heading.

Document:
{text[:4000]}"""

    res = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user}
        ],
        temperature=0.3,
        max_tokens=2000
    )

    return res.choices[0].message.content

# ================= TEXT EXTRACTION =================

def extract_text(data, ext):
    try:
        if ext == "pdf":
            reader = PyPDF2.PdfReader(io.BytesIO(data))
            text = ""
            for p in reader.pages:
                text += p.extract_text() or ""
            return text

        elif ext in ["jpg", "jpeg", "png"]:
            img = Image.open(io.BytesIO(data))
            return pytesseract.image_to_string(img, lang="eng+urd")

        elif ext in ["docx", "doc"]:
            doc = DocxDocument(io.BytesIO(data))
            return "\n".join(p.text for p in doc.paragraphs)

        elif ext == "txt":
            return data.decode("utf-8", errors="ignore")

    except:
        return ""

    return ""

# ================= ENDPOINT =================

@app.post("/analyze")
async def analyze_doc(file: UploadFile = File(...), language: str = Form("english")):
    try:
        data = await file.read()
        ext = file.filename.split(".")[-1].lower()

        # ── 1. validate file type ──
        allowed_extensions = {"pdf", "docx", "doc", "txt", "jpg", "jpeg", "png"}
        if ext not in allowed_extensions:
            raise HTTPException(400, get_error_message("unsupported_file", language, ext))

        # ── 2. image pre-check ──
        if not image_has_sufficient_text(data, ext):
            raise HTTPException(400, get_error_message("insufficient_image_text", language))

        # ── 3. extract text ──
        text = extract_text(data, ext)

        if not text or (len(text.strip()) < 30 and not is_template_document(text)):
            raise HTTPException(400, get_error_message("insufficient_text", language))

        # ── 4. legal document detection ──
        if not is_legal_document(text):
            raise HTTPException(400, get_error_message("not_legal", language))

        # ── 5. analyze ──
        result = analyze(text, language)

        return {
            "success": True,
            "analysis": result
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"{get_error_message('unexpected_error', language)}: {str(e)}")


@app.get("/api/status")
def home():
    return {
        "status": "✅ LegalAssist Running",
        "message": "Hybrid AI legal document analyzer",
        "features": [
            "🤖 Hybrid detection (NLP + LLM)",
            "📸 Camera/Scan support",
            "🌐 English & Urdu",
            "⚖️ Smart legal verification",
            "📄 PDF, DOCX, TXT, JPG, PNG support"
        ],
        "detection_strategy": "Image pre-check → Legal title fast-pass → Keyword scoring → Structure patterns → Skeptical LLM fallback"
    }


if __name__ == "__main__":
    import uvicorn
    print("\n" + "=" * 70)
    print("⚖️  LegalAssist - Hybrid Legal Document Analyzer")
    print("=" * 70)
    print("🤖 NLP + LLM Hybrid Detection (Fixed & Stricter)")
    print("📸 Camera & Scan Support with image pre-check")
    print("🌐 English & Urdu")
    print("📄 PDF, DOCX, TXT, JPG, PNG")
    print("=" * 70 + "\n")
    uvicorn.run("analyzer:app", host="127.0.0.1", port=8000, reload=True)

app.mount("/", StaticFiles(directory="build", html=True), name="static")