import PyPDF2
import pdfplumber

def extract_text_from_pdf(pdf_file):
    """استخراج النص من ملف PDF"""
    try:
        with pdfplumber.open(pdf_file) as pdf:
            text = ""
            for page in pdf.pages:
                text += page.extract_text() + "\n"
        return text
    except Exception as e:
        return f"Error processing PDF: {str(e)}"

def extract_questions_from_text(text):
    """استخراج الأسئلة من النص"""
    # منطق استخراج الأسئلة تلقائياً
    pass