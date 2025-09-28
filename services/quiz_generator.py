import random
from transformers import pipeline

def generate_questions_from_text(text, num_questions=5):
    """توليد أسئلة تلقائياً من النص"""
    # استخدام نماذج الذكاء الاصطناعي
    question_generator = pipeline("text2text-generation", model="mrm8488/t5-base-finetuned-question-generation-ap")
    
    questions = []
    sentences = text.split('.')
    
    for sentence in sentences[:num_questions]:
        if len(sentence.strip()) > 20:
            result = question_generator(sentence)
            questions.append(result[0]['generated_text'])
    
    return questions