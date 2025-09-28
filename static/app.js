// static/app.js
document.addEventListener('DOMContentLoaded', function() {
    loadCategories();
    setupEventListeners();
});

function loadCategories() {
    fetch('/get_categories')
        .then(response => response.json())
        .then(data => {
            const categorySelect = document.getElementById('category');
            categorySelect.innerHTML = '<option value="all">جميع المجالات</option>';
            
            data.categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                categorySelect.appendChild(option);
            });
        })
        .catch(error => console.error('Error loading categories:', error));
}

function setupEventListeners() {
    // نموذج إنشاء الاختبار
    document.getElementById('testForm').addEventListener('submit', function(e) {
        e.preventDefault();
        generateTest();
    });

    // نموذج إضافة سؤال جديد
    document.getElementById('addQuestionForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addQuestion();
    });

    // تحديث خيارات الإجابة الصحيحة عند إضافة خيارات جديدة
    document.getElementById('optionsContainer').addEventListener('input', updateCorrectAnswerOptions);
}

function generateTest() {
    const formData = {
        category: document.getElementById('category').value,
        difficulty: document.getElementById('difficulty').value,
        num_questions: document.getElementById('numQuestions').value
    };

    showLoading('جاري توليد الأسئلة...');

    fetch('/generate_test', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        if (data.success) {
            displayQuestions(data.questions);
        } else {
            alert('حدث خطأ في توليد الأسئلة: ' + data.error);
        }
    })
    .catch(error => {
        hideLoading();
        alert('حدث خطأ في الاتصال: ' + error);
    });
}

function displayQuestions(questions) {
    const questionsList = document.getElementById('questionsList');
    const questionsSection = document.getElementById('questionsSection');
    const resultsSection = document.getElementById('resultsSection');
    
    // إخفاء النتائج السابقة
    resultsSection.style.display = 'none';
    
    // عرض قسم الأسئلة
    questionsSection.style.display = 'block';
    
    let questionsHTML = '';
    
    questions.forEach((question, index) => {
        questionsHTML += `
            <div class="card question-card mb-3" data-question-id="${question.id}">
                <div class="card-header">
                    <strong>سؤال ${index + 1}:</strong> ${question.question}
                    <span class="badge bg-secondary float-start">${question.difficulty}</span>
                    <span class="badge bg-info float-start me-2">${question.category}</span>
                </div>
                <div class="card-body">
                    ${generateOptionsHTML(question.options, question.id)}
                </div>
            </div>
        `;
    });
    
    questionsList.innerHTML = questionsHTML;
    
    // التمرير إلى قسم الأسئلة
    questionsSection.scrollIntoView({ behavior: 'smooth' });
}

function generateOptionsHTML(options, questionId) {
    let optionsHTML = '';
    const letters = ['أ', 'ب', 'ج', 'د', 'ه', 'و'];
    
    options.forEach((option, index) => {
        if (option.trim()) {
            optionsHTML += `
                <div class="form-check mb-2">
                    <input class="form-check-input" type="radio" 
                           name="question_${questionId}" 
                           id="option_${questionId}_${index}"
                           value="${option}">
                    <label class="form-check-label" for="option_${questionId}_${index}">
                        ${letters[index]}) ${option}
                    </label>
                </div>
            `;
        }
    });
    
    return optionsHTML;
}

function addOption() {
    const optionsContainer = document.getElementById('optionsContainer');
    const optionInputs = optionsContainer.getElementsByClassName('option-input');
    
    if (optionInputs.length < 6) {
        const newOptionInput = document.createElement('input');
        newOptionInput.type = 'text';
        newOptionInput.className = 'form-control mb-2 option-input';
        newOptionInput.placeholder = `الخيار ${optionInputs.length + 1}`;
        optionsContainer.appendChild(newOptionInput);
        
        updateCorrectAnswerOptions();
    } else {
        alert('الحد الأقصى للخيارات هو 6');
    }
}

function updateCorrectAnswerOptions() {
    const optionsContainer = document.getElementById('optionsContainer');
    const correctAnswerSelect = document.getElementById('correctAnswer');
    const optionInputs = optionsContainer.getElementsByClassName('option-input');
    
    // حفظ القيمة المحددة حالياً
    const currentValue = correctAnswerSelect.value;
    
    // تحديث الخيارات
    correctAnswerSelect.innerHTML = '<option value="">اختر الإجابة الصحيحة</option>';
    
    Array.from(optionInputs).forEach((input, index) => {
        if (input.value.trim()) {
            const letters = ['أ', 'ب', 'ج', 'د', 'ه', 'و'];
            const option = document.createElement('option');
            option.value = input.value;
            option.textContent = `${letters[index]}) ${input.value}`;
            correctAnswerSelect.appendChild(option);
        }
    });
    
    // محاولة استعادة القيمة المحددة سابقاً
    if (currentValue) {
        correctAnswerSelect.value = currentValue;
    }
}

function addQuestion() {
    const questionText = document.getElementById('questionText').value;
    const options = Array.from(document.getElementById('optionsContainer').getElementsByClassName('option-input'))
                        .map(input => input.value.trim())
                        .filter(value => value !== '');
    const correctAnswer = document.getElementById('correctAnswer').value;
    const category = document.getElementById('questionCategory').value;
    const difficulty = document.getElementById('questionDifficulty').value;
    
    // التحقق من البيانات
    if (!questionText) {
        alert('يرجى إدخال نص السؤال');
        return;
    }
    
    if (options.length < 2) {
        alert('يرجى إدخال خيارين على الأقل');
        return;
    }
    
    if (!correctAnswer) {
        alert('يرجى اختيار الإجابة الصحيحة');
        return;
    }
    
    const formData = {
        question: questionText,
        options: options,
        correct_answer: correctAnswer,
        category: category,
        difficulty: difficulty
    };
    
    showLoading('جاري إضافة السؤال...');
    
    fetch('/add_question', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        if (data.success) {
            alert('تمت إضافة السؤال بنجاح!');
            resetAddQuestionForm();
            loadCategories(); // تحديث القائمة لأننا أضفنا مجال جديد
        } else {
            alert('حدث خطأ في إضافة السؤال: ' + data.error);
        }
    })
    .catch(error => {
        hideLoading();
        alert('حدث خطأ في الاتصال: ' + error);
    });
}

function resetAddQuestionForm() {
    document.getElementById('addQuestionForm').reset();
    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = `
        <input type="text" class="form-control mb-2 option-input" placeholder="الخيار الأول">
        <input type="text" class="form-control mb-2 option-input" placeholder="الخيار الثاني">
    `;
    updateCorrectAnswerOptions();
}

function submitTest() {
    const questions = document.querySelectorAll('[data-question-id]');
    const answers = {};
    let allAnswered = true;
    
    // جمع الإجابات
    questions.forEach(questionCard => {
        const questionId = questionCard.getAttribute('data-question-id');
        const selectedOption = questionCard.querySelector('input[type="radio"]:checked');
        
        if (selectedOption) {
            answers[questionId] = selectedOption.value;
        } else {
            allAnswered = false;
            questionCard.style.border = '2px solid red';
        }
    });
    
    if (!allAnswered) {
        alert('يرجى الإجابة على جميع الأسئلة قبل التصحيح');
        return;
    }
    
    showLoading('جاري تصحيح الإجابات...');
    
    fetch('/submit_answers', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ answers: answers })
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        displayResults(data);
    })
    .catch(error => {
        hideLoading();
        alert('حدث خطأ في التصحيح: ' + error);
    });
}

function displayResults(data) {
    const resultsSection = document.getElementById('resultsSection');
    const questionsSection = document.getElementById('questionsSection');
    
    let resultsHTML = `
        <div class="card question-card">
            <div class="card-header bg-success text-white">
                <h4 class="mb-0">📊 نتائج الاختبار</h4>
            </div>
            <div class="card-body">
                <div class="row text-center mb-4">
                    <div class="col-md-4">
                        <div class="p-3 bg-light rounded">
                            <h3>${data.score}/${data.total}</h3>
                            <p>الدرجة</p>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="p-3 bg-light rounded">
                            <h3>${data.percentage}%</h3>
                            <p>النسبة المئوية</p>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="p-3 bg-light rounded">
                            <h3>${getGrade(data.percentage)}</h3>
                            <p>التقدير</p>
                        </div>
                    </div>
                </div>
                
                <h5>تفاصيل الإجابات:</h5>
    `;
    
    data.results.forEach((result, index) => {
        const cardClass = result.is_correct ? 'correct-answer' : 'wrong-answer';
        const icon = result.is_correct ? '✅' : '❌';
        
        resultsHTML += `
            <div class="card mb-3 ${cardClass}">
                <div class="card-header">
                    ${icon} سؤال ${index + 1}
                </div>
                <div class="card-body">
                    <p><strong>السؤال:</strong> ${result.question}</p>
                    <p><strong>إجابتك:</strong> ${result.user_answer}</p>
                    <p><strong>الإجابة الصحيحة:</strong> ${result.correct_answer}</p>
                </div>
            </div>
        `;
    });
    
    resultsHTML += `
                <div class="text-center mt-4">
                    <button class="btn btn-primary me-2" onclick="generateNewTest()">🔄 إنشاء اختبار جديد</button>
                    <button class="btn btn-success" onclick="saveTest()">💾 حفظ هذا الاختبار</button>
                </div>
            </div>
        </div>
    `;
    
    resultsSection.innerHTML = resultsHTML;
    resultsSection.style.display = 'block';
    
    // التمرير إلى النتائج
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

function getGrade(percentage) {
    if (percentage >= 90) return 'امتياز 🏆';
    if (percentage >= 80) return 'جيد جداً ⭐';
    if (percentage >= 70) return 'جيد 👍';
    if (percentage >= 60) return 'مقبول 👌';
    return 'راسب ❌';
}

function generateNewTest() {
    document.getElementById('testForm').scrollIntoView({ behavior: 'smooth' });
}

function saveTest() {
    const questions = document.querySelectorAll('[data-question-id]');
    const testData = [];
    
    questions.forEach(questionCard => {
        const questionId = questionCard.getAttribute('data-question-id');
        const questionText = questionCard.querySelector('.card-header strong').nextSibling.textContent.trim();
        const options = Array.from(questionCard.querySelectorAll('.form-check-label'))
                           .map(label => label.textContent.split(') ')[1]);
        
        testData.push({
            id: questionId,
            question: questionText,
            options: options
        });
    });
    
    const title = prompt('أدخل عنوان للاختبار:', `اختبار إدارة المشاريع - ${new Date().toLocaleDateString('ar-EG')}`);
    
    if (title) {
        showLoading('جاري حفظ الاختبار...');
        
        fetch('/save_test', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: title,
                questions: testData
            })
        })
        .then(response => response.json())
        .then(data => {
            hideLoading();
            if (data.success) {
                alert('تم حفظ الاختبار بنجاح!');
            } else {
                alert('حدث خطأ في حفظ الاختبار');
            }
        })
        .catch(error => {
            hideLoading();
            alert('حدث خطأ في الاتصال: ' + error);
        });
    }
}

function showLoading(message) {
    // إخفاء أي loading سابق
    hideLoading();
    
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loadingOverlay';
    loadingDiv.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        color: white;
        font-size: 18px;
    `;
    
    loadingDiv.innerHTML = `
        <div class="text-center">
            <div class="spinner-border text-light mb-3" role="status"></div>
            <div>${message}</div>
        </div>
    `;
    
    document.body.appendChild(loadingDiv);
}

function hideLoading() {
    const loadingDiv = document.getElementById('loadingOverlay');
    if (loadingDiv) {
        loadingDiv.remove();
    }
}

// إضافة خيارات عند تحميل الصفحة
updateCorrectAnswerOptions();