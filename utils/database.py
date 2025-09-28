import sqlite3
import json
from datetime import datetime

def get_db_connection():
    """إنشاء اتصال بقاعدة البيانات"""
    conn = sqlite3.connect('expert_system.db')
    conn.row_factory = sqlite3.Row
    return conn

def add_question_to_db(question_data):
    """إضافة سؤال جديد إلى قاعدة البيانات"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''INSERT INTO questions 
                     (question_text, options, correct_answer, category, difficulty, source)
                     VALUES (?, ?, ?, ?, ?, ?)''',
                  (question_data['question_text'],
                   json.dumps(question_data['options']),
                   question_data['correct_answer'],
                   question_data['category'],
                   question_data['difficulty'],
                   question_data.get('source', 'user')))
    
    conn.commit()
    conn.close()