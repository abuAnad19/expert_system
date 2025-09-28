from flask import Flask, render_template, request, jsonify, session, redirect, url_for
import sqlite3
import json
import random
import os
from datetime import datetime

app = Flask(__name__)
app.secret_key = 'your-secret-key-here'
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB

# إنشاء قاعدة البيانات والبيانات الأولية
def init_database():
    conn = sqlite3.connect('expert_system.db')
    c = conn.cursor()
    
    # جدول الأسئلة
    c.execute('''CREATE TABLE IF NOT EXISTS questions
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  question_text TEXT NOT NULL,
                  options TEXT NOT NULL,
                  correct_answer TEXT NOT NULL,
                  category TEXT NOT NULL,
                  difficulty TEXT NOT NULL,
                  source TEXT DEFAULT 'system',
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')
    
    # جدول الاختبارات
    c.execute('''CREATE TABLE IF NOT EXISTS tests
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  title TEXT NOT NULL,
                  questions TEXT NOT NULL,
                  user_id TEXT,
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')
    
    # إضافة بيانات أولية عن Project Management
    add_sample_questions(c)
    
    conn.commit()
    conn.close()

def add_sample_questions(cursor):
    """إضافة أسئلة نموذجية عن Project Management"""
    sample_questions = [
        {
            'question': 'ما هو الهدف الأساسي من إدارة المشاريع؟',
            'options': ['إكمال المشروع في الوقت المحدد', 'تحقيق أهداف المشروع بكفاءة', 'تخطيط المهام فقط', 'مراقبة التكاليف'],
            'correct': 'تحقيق أهداف المشروع بكفاءة',
            'category': 'Project Management Basics',
            'difficulty': 'easy'
        },
        {
            'question': 'أي من هذه يعد من مراحل دورة حياة المشروع؟',
            'options': ['التخطيط، التنفيذ، المراقبة، الإنهاء', 'التصميم، البرمجة، الاختبار', 'التحليل، التطوير، النشر', 'المبادرة، الدراسة، التنفيذ'],
            'correct': 'التخطيط، التنفيذ، المراقبة، الإنهاء',
            'category': 'Project Lifecycle',
            'difficulty': 'easy'
        },
        {
            'question': 'ما هو مثلث إدارة المشاريع؟',
            'options': ['الوقت، التكلفة، النطاق', 'الجودة، الوقت، المخاطر', 'الموارد، الوقت، الجودة', 'التكلفة، الجودة، المخاطر'],
            'correct': 'الوقت، التكلفة، النطاق',
            'category': 'Project Constraints',
            'difficulty': 'medium'
        },
        {
            'question': 'أي من هذه ليست من مجموعات عمليات إدارة المشاريع حسب PMI؟',
            'options': ['بدء المشروع', 'تخطيط المشروع', 'تنفيذ المشروع', 'إدارة الفريق'],
            'correct': 'إدارة الفريق',
            'category': 'PMI Knowledge Areas',
            'difficulty': 'medium'
        },
        {
            'question': 'ما هو WBS في إدارة المشاريع؟',
            'options': ['هيكل تقسيم العمل', 'نظام تتبع العمل', 'مخطط تدفق العمل', 'تحليل نقاط العمل'],
            'correct': 'هيكل تقسيم العمل',
            'category': 'Project Planning',
            'difficulty': 'hard'
        }
    ]
    
    for q in sample_questions:
        cursor.execute('''INSERT OR IGNORE INTO questions 
                         (question_text, options, correct_answer, category, difficulty, source)
                         VALUES (?, ?, ?, ?, ?, ?)''',
                      (q['question'], json.dumps(q['options']), q['correct'], 
                       q['category'], q['difficulty'], 'system'))

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/generate_test', methods=['POST'])
def generate_test():
    data = request.json
    category = data.get('category', 'all')
    difficulty = data.get('difficulty', 'all')
    num_questions = int(data.get('num_questions', 10))
    
    conn = sqlite3.connect('expert_system.db')
    c = conn.cursor()
    
    # بناء الاستعلام بناءً على الفلاتر
    query = "SELECT * FROM questions WHERE 1=1"
    params = []
    
    if category != 'all':
        query += " AND category = ?"
        params.append(category)
    
    if difficulty != 'all':
        query += " AND difficulty = ?"
        params.append(difficulty)
    
    c.execute(query, params)
    all_questions = c.fetchall()
    
    # اختيار عشوائي للأسئلة
    if len(all_questions) > num_questions:
        selected_questions = random.sample(all_questions, num_questions)
    else:
        selected_questions = all_questions
    
    # تحضير الأسئلة للعرض
    test_questions = []
    for q in selected_questions:
        test_questions.append({
            'id': q[0],
            'question': q[1],
            'options': json.loads(q[2]),
            'correct_answer': q[3],
            'category': q[4],
            'difficulty': q[5]
        })
    
    conn.close()
    
    return jsonify({
        'success': True,
        'questions': test_questions,
        'total_questions': len(test_questions)
    })

@app.route('/add_question', methods=['POST'])
def add_question():
    data = request.json
    question_text = data.get('question')
    options = data.get('options', [])
    correct_answer = data.get('correct_answer')
    category = data.get('category', 'Custom')
    difficulty = data.get('difficulty', 'medium')
    
    if not question_text or len(options) < 2 or not correct_answer:
        return jsonify({'success': False, 'error': 'بيانات غير مكتملة'})
    
    conn = sqlite3.connect('expert_system.db')
    c = conn.cursor()
    
    c.execute('''INSERT INTO questions 
                 (question_text, options, correct_answer, category, difficulty, source)
                 VALUES (?, ?, ?, ?, ?, ?)''',
              (question_text, json.dumps(options), correct_answer, 
               category, difficulty, 'user'))
    
    conn.commit()
    conn.close()
    
    return jsonify({'success': True, 'message': 'تمت إضافة السؤال بنجاح'})

@app.route('/save_test', methods=['POST'])
def save_test():
    data = request.json
    title = data.get('title', 'اختبار بدون عنوان')
    questions = data.get('questions', [])
    
    conn = sqlite3.connect('expert_system.db')
    c = conn.cursor()
    
    c.execute('''INSERT INTO tests (title, questions, user_id)
                 VALUES (?, ?, ?)''',
              (title, json.dumps(questions), session.get('user_id', 'anonymous')))
    
    conn.commit()
    conn.close()
    
    return jsonify({'success': True, 'message': 'تم حفظ الاختبار بنجاح'})

@app.route('/get_categories')
def get_categories():
    conn = sqlite3.connect('expert_system.db')
    c = conn.cursor()
    
    c.execute("SELECT DISTINCT category FROM questions")
    categories = [row[0] for row in c.fetchall()]
    
    conn.close()
    
    return jsonify({'categories': categories})

@app.route('/submit_answers', methods=['POST'])
def submit_answers():
    data = request.json
    user_answers = data.get('answers', {})
    
    conn = sqlite3.connect('expert_system.db')
    c = conn.cursor()
    
    score = 0
    total = len(user_answers)
    results = []
    
    for question_id, user_answer in user_answers.items():
        c.execute("SELECT question_text, correct_answer FROM questions WHERE id = ?", (question_id,))
        result = c.fetchone()
        
        if result:
            question_text, correct_answer = result
            is_correct = (user_answer == correct_answer)
            if is_correct:
                score += 1
            
            results.append({
                'question': question_text,
                'user_answer': user_answer,
                'correct_answer': correct_answer,
                'is_correct': is_correct
            })
    
    conn.close()
    
    percentage = (score / total) * 100 if total > 0 else 0
    
    return jsonify({
        'score': score,
        'total': total,
        'percentage': round(percentage, 2),
        'results': results
    })

if __name__ == '__main__':
    init_database()
    app.run(debug=True)