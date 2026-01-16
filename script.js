// --- JAVASCRIPT LOGIC (CONNECTED TO MONGODB 🌍) ---

let currentUser = localStorage.getItem('currentUser') || null; 
let quizzes = []; // Data will come from Server
let isLoginMode = true; 
const BACKEND_URL = "http://localhost:5000";

// ON PAGE LOAD
document.addEventListener('DOMContentLoaded', function() {
    if (currentUser) {
        enterDashboard(); 
    } else {
        showSection('authSection');
    }
});

// --- AUTH (Login/Register) ---
function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    const title = document.getElementById('authTitle');
    const btn = document.getElementById('authBtn');
    const toggleLink = document.getElementById('toggleLink');

    if (isLoginMode) {
        title.innerText = "Login 🔐";
        btn.innerText = "Login";
        toggleLink.innerText = "Register Now";
    } else {
        title.innerText = "Register 📝";
        btn.innerText = "Register";
        toggleLink.innerText = "Login Here";
    }
}

async function handleAuth() {
    const nameIn = document.getElementById('username').value.trim();
    const passIn = document.getElementById('password').value.trim();

    if (!nameIn || !passIn) return alert("Please enter Username and Password!");

    const endpoint = isLoginMode ? '/login' : '/register';
    
    try {
        const response = await fetch(`${BACKEND_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: nameIn, pass: passIn })
        });
        const data = await response.json();

        if (response.ok) {
            if (isLoginMode) {
                currentUser = data.user;
                localStorage.setItem('currentUser', currentUser);
                enterDashboard();
            } else {
                alert("Registered! Please Login.");
                toggleAuthMode();
            }
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error(error);
        alert("Server Error! Make sure 'node index.js' is running.");
    }
}

function enterDashboard() {
    document.getElementById('userDisplay').innerText = currentUser;
    document.getElementById('logoutBtn').classList.remove('hidden');
    showSection('dashboardSection');
}

document.getElementById('logoutBtn').addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('currentUser'); 
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    document.getElementById('logoutBtn').classList.add('hidden');
    showSection('authSection');
});

function showSection(id) {
    const sections = ['authSection', 'dashboardSection', 'createQuizSection', 'quizListSection', 'takeQuizSection', 'resultSection'];
    sections.forEach(secId => document.getElementById(secId)?.classList.add('hidden'));
    document.getElementById(id)?.classList.remove('hidden');
}

function showDashboard() { showSection('dashboardSection'); }

// --- CREATE QUIZ (SEND TO DB 🚀) ---
let tempQuestionCount = 0; 
function showCreateQuiz() {
    tempQuestionCount = 0;
    document.getElementById('newQuizTitle').value = '';
    document.getElementById('questionsContainer').innerHTML = '';
    addQuestionInput(); 
    showSection('createQuizSection');
}

function addQuestionInput() {
    tempQuestionCount++;
    const container = document.getElementById('questionsContainer');
    const div = document.createElement('div');
    div.classList.add('question-block');
    div.innerHTML = `
        <h4>Question ${tempQuestionCount}</h4>
        <input type="text" class="q-text" placeholder="Question Text" required style="width: 100%; margin-bottom: 5px;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <input type="text" class="q-opt1" placeholder="Option 1" required>
            <input type="text" class="q-opt2" placeholder="Option 2" required>
            <input type="text" class="q-opt3" placeholder="Option 3" required>
            <input type="text" class="q-opt4" placeholder="Option 4" required>
        </div>
        <label>Correct Answer:</label>
        <select class="q-ans">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
            <option value="3">Option 3</option>
            <option value="4">Option 4</option>
        </select>
    `;
    container.appendChild(div);
}

async function saveQuiz() {
    const title = document.getElementById('newQuizTitle').value.trim();
    if (!title) return alert("Please Enter Title!");

    const blocks = document.querySelectorAll('.question-block');
    let questions = [];

    blocks.forEach((block) => {
        const qText = block.querySelector('.q-text')?.value.trim();
        const o1 = block.querySelector('.q-opt1')?.value.trim();
        const o2 = block.querySelector('.q-opt2')?.value.trim();
        const o3 = block.querySelector('.q-opt3')?.value.trim();
        const o4 = block.querySelector('.q-opt4')?.value.trim();
        const ans = block.querySelector('.q-ans')?.value;

        if (qText && o1) {
            questions.push({
                text: qText,
                options: [o1, o2, o3, o4],
                correct: parseInt(ans)
            });
        }
    });

    if (questions.length === 0) return alert("Add at least one question!");

    const newQuiz = { title, creator: currentUser, questions };

    // SEND TO BACKEND
    try {
        const res = await fetch(`${BACKEND_URL}/quizzes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newQuiz)
        });
        if(res.ok) {
            alert("Quiz Saved to Database! ✅");
            showDashboard();
        }
    } catch (err) {
        alert("Error Saving Quiz!");
    }
}

// --- QUIZ LIST (FETCH FROM DB 🌍) ---
async function showQuizList() {
    const listContainer = document.getElementById('availableQuizzesList');
    listContainer.innerHTML = 'Loading...';

    try {
        const res = await fetch(`${BACKEND_URL}/quizzes`);
        quizzes = await res.json();
    } catch (err) {
        console.error(err);
        listContainer.innerHTML = 'Error loading quizzes.';
        return;
    }

    listContainer.innerHTML = '';
    if (quizzes.length === 0) {
        listContainer.innerHTML = '<p>No quizzes found. Create one!</p>';
    } else {
        quizzes.forEach((quiz) => {
            const div = document.createElement('div');
            div.classList.add('card');
            div.innerHTML = `
                <h3>📚 ${quiz.title}</h3>
                <p style="font-size:0.9rem; color:#666;">Created by: ${quiz.creator}</p>
                <div style="display:flex; gap:10px; margin-top:15px;">
                    <button onclick='startQuiz("${quiz._id}")' style="background:#6c5ce7; width:70%;">Start Quiz ▶️</button>
                    <button onclick='deleteQuiz("${quiz._id}")' style="background:#ff7675; width:30%;">Delete 🗑️</button>
                </div>
            `;
            listContainer.appendChild(div);
        });
    }
    showSection('quizListSection');
}

async function deleteQuiz(id) {
    if (confirm("Delete this quiz?")) {
        await fetch(`${BACKEND_URL}/quizzes/${id}`, { method: 'DELETE' });
        showQuizList();
    }
}

// --- TAKE QUIZ ---
let currentQuiz = null;
let currentQuestionIndex = 0;
let userAnswers = {};
let timerInterval;
let timeLeft = 15;

function startQuiz(quizId) {
    currentQuiz = quizzes.find(q => q._id === quizId);
    if(!currentQuiz) return;
    
    currentQuestionIndex = 0;
    userAnswers = {};
    document.getElementById('solvingQuizTitle').innerText = currentQuiz.title;
    showQuestion();
    showSection('takeQuizSection');
}

function showQuestion() {
    clearInterval(timerInterval); 
    timeLeft = 15; 
    const timeDisplay = document.getElementById('timeCount');
    if(timeDisplay) timeDisplay.innerText = timeLeft;
    
    timerInterval = setInterval(() => {
        timeLeft--;
        if(timeDisplay) timeDisplay.innerText = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            autoNext();
        }
    }, 1000);

    const display = document.getElementById('quizDisplayArea');
    const q = currentQuiz.questions[currentQuestionIndex];
    
    display.innerHTML = `
        <div class="question-block">
            <p><strong>Q${currentQuestionIndex + 1}/${currentQuiz.questions.length}</strong></p>
            <p style="font-size: 1.1rem; margin: 10px 0;">${q.text}</p>
            ${q.options.map((opt, i) => `
                <div style="margin: 8px 0;">
                    <label class="option-label">
                        <input type="radio" name="currentQ" value="${i + 1}" 
                        ${userAnswers[currentQuestionIndex] === (i + 1) ? 'checked' : ''} 
                        onclick="saveAnswer(${i + 1})"> ${opt}
                    </label>
                </div>
            `).join('')}
        </div>
    `;

    document.getElementById('prevBtn').style.display = currentQuestionIndex === 0 ? 'none' : 'inline-block';
    
    if (currentQuestionIndex === currentQuiz.questions.length - 1) {
        document.getElementById('nextBtn').style.display = 'none';
        document.getElementById('submitBtn').style.display = 'inline-block';
    } else {
        document.getElementById('nextBtn').style.display = 'inline-block';
        document.getElementById('submitBtn').style.display = 'none';
    }
}

function saveAnswer(val) { userAnswers[currentQuestionIndex] = val; }
function nextQuestion() { if(currentQuestionIndex < currentQuiz.questions.length - 1) { currentQuestionIndex++; showQuestion(); } }
function prevQuestion() { if(currentQuestionIndex > 0) { currentQuestionIndex--; showQuestion(); } }
function autoNext() { nextQuestion(); }

function submitQuiz() {
    clearInterval(timerInterval);
    let score = 0;
    let reviewHTML = "";
    
    currentQuiz.questions.forEach((q, index) => {
        const val = userAnswers[index];
        const isCorrect = val === q.correct;
        if(isCorrect) score++;
        
        reviewHTML += `
            <div class="review-item ${isCorrect ? 'correct' : 'wrong'}">
                <p>Q${index+1}: ${q.text}</p>
                <p>Your Answer: ${val ? q.options[val-1] : 'Not Answered'} ${isCorrect ? '✅' : '❌'}</p>
                ${!isCorrect ? `<p>Correct: ${q.options[q.correct-1]}</p>` : ''}
            </div>
        `;
    });

    document.getElementById('scoreDisplay').innerText = `Your Score: ${score} / ${currentQuiz.questions.length}`;
    
    if (score === currentQuiz.questions.length && typeof confetti === 'function') {
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    }

    let container = document.getElementById('reviewContainer');
    if(!container) {
        container = document.createElement('div');
        container.id = 'reviewContainer';
        container.className = 'review-box';
        document.getElementById('resultSection').querySelector('.card').appendChild(container);
    }
    container.innerHTML = reviewHTML;
    showSection('resultSection');
}