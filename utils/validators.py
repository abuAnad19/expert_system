def validate_question_data(data):
    """التحقق من صحة بيانات السؤال"""
    errors = []
    
    if not data.get('question_text', '').strip():
        errors.append('نص السؤال مطلوب')
    
    options = data.get('options', [])
    if len(options) < 2:
        errors.append('يجب إدخال خيارين على الأقل')
    
    if not data.get('correct_answer'):
        errors.append('الإجابة الصحيحة مطلوبة')
    
    return errors

def validate_test_parameters(category, difficulty, num_questions):
    """التحقق من معايير الاختبار"""
    errors = []
    
    if int(num_questions) < 1 or int(num_questions) > 50:
        errors.append('عدد الأسئلة يجب أن يكون بين 1 و 50')
    
    return errors