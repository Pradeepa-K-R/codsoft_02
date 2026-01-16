// --- JAVASCRIPT LOGIC (FINAL VERSION WITH ALL FEATURES 🚀) ---

// 1. DATA INITIALIZATION 📂
let currentUser = localStorage.getItem('currentUser') || null; 
let quizzes = JSON.parse(localStorage.getItem('quizzes')) || [];
let users = JSON.parse(localStorage.getItem('users')) || []; 
let isLoginMode = true; 

// 2. ON PAGE LOAD 🚀
document.addEventListener('DOMContentLoaded', function() {
    if (currentUser) {
        enterDashboard(); 
    } else {
        showSection('authSection');
    }
});

// --- AUTHENTICATION LOGIC ---

function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    const title = document.getElementById('authTitle');
    const sub = document.getElementById('authSubTitle');
    const btn = document.getElementById('authBtn');
    const toggleLink = document.getElementById('toggleLink');
    const toggleText = document.getElementById('toggleText');

    if (isLoginMode) {
        title.innerText = "Login 🔐";
        sub.innerText = "Welcome back!";
        btn.innerText = "Login";
        toggleText.innerText = "New here? ";
        toggleLink.innerText = "Register Now";
    } else {
        title.innerText = "Register 📝";
        sub.innerText = "Create a new account";
        btn.innerText = "Register";
        toggleText.innerText = "Already have an account? ";
        toggleLink.innerText = "Login Here";
    }
}

function handleAuth() {
    const nameIn = document.getElementById('username').value.trim();
    const passIn = document.getElementById('password').value.trim();

    if (!nameIn || !passIn) return alert("Please enter Username and Password!");

    if (isLoginMode) {
        // LOGIN
        const userFound = users.find(u => u.name === nameIn && u.pass === passIn);
        if (userFound) {
            currentUser = nameIn;
            localStorage.setItem('currentUser', currentUser); 
            enterDashboard();
        } else {
            alert("Invalid Username or Password!");
        }
    } else {
        // REGISTER
        const userExists = users.find(u => u.name === nameIn);
        if (userExists) {
            alert("Username already exists!");
        } else {
            users.push({ name: nameIn, pass: passIn });
            localStorage.setItem('users', JSON.stringify(users));
            alert("Registration Successful! Please Login.");
            toggleAuthMode();
        }
    }
}

function enterDashboard() {
    document.getElementById('userDisplay').innerText = currentUser;
    document.getElementById('logoutBtn').classList.remove('hidden');
    showSection('dashboardSection');
}

// --- LOGOUT & NAVIGATION ---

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
    sections.forEach(secId => {
        const el = document.getElementById(secId);
        if(el) el.classList.add('hidden');
    });
    const target = document.getElementById(id);
    if(target) target.classList.remove('hidden');
}

function showDashboard() { showSection('dashboardSection'); }

// --- CREATE QUIZ LOGIC (FIXED & ROBUST) ---

let tempQuestionCount = 0; 

function showCreateQuiz() {
    tempQuestionCount = 0;
    // Reset Title
    const titleInput = document.getElementById('newQuizTitle');
    if(titleInput) titleInput.value = '';
    
    // Clear Container
    const container = document.getElementById('questionsContainer');
    if(container) container.innerHTML = '';
    
    addQuestionInput(); 
    showSection('createQuizSection');
}

function addQuestionInput() {
    tempQuestionCount++;
    const container = document.getElementById('questionsContainer');
    const div = document.createElement('div');
    div.classList.add('question-block'); // Important for saving
    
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

function saveQuiz() {
    // 1. Get Title
    const titleInput = document.getElementById('newQuizTitle');
    const title = titleInput ? titleInput.value.trim() : "";

    if (!title) return alert("Please Enter a Quiz Title!");

    const newQuiz = {
        id: Date.now(),
        title: title,
        creator: currentUser,
        questions: []
    };

    // 2. Get Blocks
    const blocks = document.querySelectorAll('.question-block');
    if (blocks.length === 0) return alert("Please add at least one question!");

    // 3. Extract Data
    let isValid = false;

    blocks.forEach((block) => {
        // Safe selection using optional chaining (?)
        const qText = block.querySelector('.q-text')?.value.trim();
        const o1 = block.querySelector('.q-opt1')?.value.trim();
        const o2 = block.querySelector('.q-opt2')?.value.trim();
        const o3 = block.querySelector('.q-opt3')?.value.trim();
        const o4 = block.querySelector('.q-opt4')?.value.trim();
        const ans = block.querySelector('.q-ans')?.value;

        if (qText && o1 && o2) {
            newQuiz.questions.push({
                text: qText,
                options: [o1, o2, o3, o4],
                correct: parseInt(ans)
            });
            isValid = true;
        }
    });

    if (!isValid) return alert("Please fill at least one question properly!");

    // 4. Save
    quizzes.push(newQuiz);
    localStorage.setItem('quizzes', JSON.stringify(quizzes)); 
    
    alert("Quiz Saved Successfully! ✅");
    showDashboard();
}

// --- QUIZ LIST (WITH DELETE 🗑️) ---

function showQuizList() {
    const listContainer = document.getElementById('availableQuizzesList');
    listContainer.innerHTML = '';
    
    quizzes = JSON.parse(localStorage.getItem('quizzes')) || [];

    if (quizzes.length === 0) {
        listContainer.innerHTML = '<p>No quizzes available. Create one!</p>';
    } else {
        quizzes.forEach((quiz, index) => {
            const div = document.createElement('div');
            div.classList.add('card');
            div.style.textAlign = "left"; 

            // Quiz Info
            const info = document.createElement('div');
            info.innerHTML = `<h3>📚 ${quiz.title}</h3><p style="font-size:0.9rem; color:#666;">Created by: ${quiz.creator}</p>`;
            div.appendChild(info);

            // Buttons
            const btnContainer = document.createElement('div');
            btnContainer.style.display = "flex";
            btnContainer.style.gap = "10px";
            btnContainer.style.marginTop = "15px";

            // Start Button
            const startBtn = document.createElement('button');
            startBtn.innerText = "Start Quiz ▶️";
            startBtn.style.background = "#6c5ce7"; 
            startBtn.style.width = "70%";
            startBtn.style.marginTop = "0"; 
            startBtn.onclick = () => startQuiz(quiz);

            // Delete Button
            const delBtn = document.createElement('button');
            delBtn.innerText = "Delete 🗑️";
            delBtn.style.background = "#ff7675"; 
            delBtn.style.width = "30%";
            delBtn.style.marginTop = "0";
            delBtn.onclick = () => deleteQuiz(index);

            btnContainer.appendChild(startBtn);
            btnContainer.appendChild(delBtn);
            div.appendChild(btnContainer);

            listContainer.appendChild(div);
        });
    }
    showSection('quizListSection');
}

function deleteQuiz(index) {
    if (confirm("Are you sure you want to delete this quiz?")) {
        quizzes.splice(index, 1);
        localStorage.setItem('quizzes', JSON.stringify(quizzes));
        showQuizList(); // Refresh list
    }
}

// --- TAKE QUIZ (TIMER ⏳ & NAVIGATION) ---

let currentQuiz = null;
let currentQuestionIndex = 0; 
let userAnswers = {}; 
let timerInterval; 
let timeLeft = 15; 

function startQuiz(quiz) {
    currentQuiz = quiz;
    currentQuestionIndex = 0; 
    userAnswers = {}; 
    document.getElementById('solvingQuizTitle').innerText = quiz.title;
    
    showQuestion(); 
    showSection('takeQuizSection');
}

function showQuestion() {
    // START TIMER
    resetTimer();

    const display = document.getElementById('quizDisplayArea');
    const q = currentQuiz.questions[currentQuestionIndex];
    const totalQ = currentQuiz.questions.length;

    display.innerHTML = `
        <div class="question-block">
            <p><strong>Question ${currentQuestionIndex + 1} of ${totalQ}</strong></p>
            <p style="font-size: 1.1rem; margin: 10px 0;">${q.text}</p>
            ${q.options.map((opt, i) => `
                <div style="margin: 8px 0;">
                    <label class="option-label">
                        <input type="radio" name="currentQ" value="${i + 1}" 
                        ${userAnswers[currentQuestionIndex] === (i + 1) ? 'checked' : ''} 
                        onclick="saveAnswer(${i + 1})"> 
                        ${opt}
                    </label>
                </div>
            `).join('')}
        </div>
    `;

    // Handle Buttons
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');

    if (currentQuestionIndex === 0) prevBtn.style.display = 'none';
    else prevBtn.style.display = 'inline-block';

    if (currentQuestionIndex === totalQ - 1) {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'inline-block';
    } else {
        nextBtn.style.display = 'inline-block';
        submitBtn.style.display = 'none';
    }
}

// --- TIMER FUNCTIONS ---
function resetTimer() {
    clearInterval(timerInterval); 
    timeLeft = 15; 
    const timeDisplay = document.getElementById('timeCount');
    if(timeDisplay) timeDisplay.innerText = timeLeft;
    
    timerInterval = setInterval(() => {
        timeLeft--;
        if(timeDisplay) timeDisplay.innerText = timeLeft;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            autoNext(); // Time Up!
        }
    }, 1000);
}

function autoNext() {
    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
        currentQuestionIndex++;
        showQuestion();
    } else {
        submitQuiz(); // Auto Submit
    }
}

function saveAnswer(selectedOption) {
    userAnswers[currentQuestionIndex] = selectedOption;
}

function nextQuestion() {
    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
        currentQuestionIndex++;
        showQuestion();
    }
}

function prevQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        showQuestion();
    }
}

// --- SUBMIT & REVIEW (WITH CONFETTI 🎉) ---

function submitQuiz() {
    clearInterval(timerInterval); // STOP TIMER
    
    let score = 0;
    let reviewHTML = ""; 

    currentQuiz.questions.forEach((q, index) => {
        const selectedVal = userAnswers[index]; 
        let userAnswerText = "Not Answered ❌";
        let isCorrect = false;
        
        if (selectedVal) {
            userAnswerText = q.options[selectedVal - 1]; 
            
            if (selectedVal === q.correct) {
                score++;
                isCorrect = true;
            }
        }

        const correctAnswerText = q.options[q.correct - 1]; 

        reviewHTML += `
            <div class="review-item ${isCorrect ? 'correct' : 'wrong'}">
                <p class="review-question">Q${index + 1}: ${q.text}</p>
                <p class="review-text">
                    Your Answer: <span class="${isCorrect ? 'text-green' : 'text-red'}">
                        ${userAnswerText} ${isCorrect ? '✅' : ''}
                    </span>
                </p>
                ${!isCorrect ? `<p class="review-text">Correct Answer: <span class="text-green">${correctAnswerText} ✅</span></p>` : ''}
            </div>
        `;
    });

    const totalQ = currentQuiz.questions.length;
    document.getElementById('scoreDisplay').innerText = `Your Score: ${score} / ${totalQ}`;
    
    // --- CONFETTI EFFECT (Only on Full Score) ---
    // Make sure confetti script is loaded in HTML
    if (score === totalQ && score > 0 && typeof confetti === 'function') {
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 }
        });
        
        // Continuous rain
        let duration = 3 * 1000;
        let animationEnd = Date.now() + duration;

        (function frame() {
            let timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) return;
            
            confetti({
                particleCount: 3,
                startVelocity: 30,
                spread: 360,
                origin: { x: Math.random(), y: Math.random() - 0.2 }
            });
            requestAnimationFrame(frame);
        }());
    }

    // Inject Review
    let reviewContainer = document.getElementById('reviewContainer');
    if(!reviewContainer) {
        reviewContainer = document.createElement('div');
        reviewContainer.id = 'reviewContainer';
        reviewContainer.className = 'review-box'; 
        document.getElementById('resultSection').querySelector('.card').appendChild(reviewContainer);
    }
    reviewContainer.innerHTML = reviewHTML;

    showSection('resultSection');
}