require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// --- DATABASE CONNECTION ---
// Unga link ah inga podunga
const DB_LINK = "mongodb+srv://pradeepakr2006_db_user:pradeeProject2025@cluster0.pmwfvux.mongodb.net/quizApp?retryWrites=true&w=majority&appName=Cluster0";

mongoose.connect(DB_LINK)
    .then(() => console.log("✅ Database Connected! 🚀"))
    .catch(err => console.error("❌ Connection Error:", err));

// --- SCHEMAS (Tables) ---

// 1. User Schema
const UserSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    pass: { type: String, required: true }
});
const User = mongoose.model('User', UserSchema);

// 2. Quiz Schema (NEW!)
const QuizSchema = new mongoose.Schema({
    title: String,
    creator: String,
    questions: [{
        text: String,
        options: [String],
        correct: Number
    }]
});
const Quiz = mongoose.model('Quiz', QuizSchema);

// --- ROUTES (API) ---

// Register
app.post('/register', async (req, res) => {
    const { name, pass } = req.body;
    try {
        const newUser = new User({ name, pass });
        await newUser.save();
        res.status(201).json({ message: "User Registered! ✅" });
    } catch (err) {
        res.status(500).json({ message: "Error Registering" });
    }
});

// Login
app.post('/login', async (req, res) => {
    const { name, pass } = req.body;
    try {
        const user = await User.findOne({ name, pass });
        if (user) {
            res.json({ message: "Login Success!", user: user.name });
        } else {
            res.status(400).json({ message: "Invalid Credentials" });
        }
    } catch (err) {
        res.status(500).json({ message: "Login Error" });
    }
});

// --- QUIZ ROUTES (NEW!) ---

// 1. Save Quiz
app.post('/quizzes', async (req, res) => {
    try {
        const newQuiz = new Quiz(req.body);
        await newQuiz.save();
        res.json({ message: "Quiz Saved to DB! 💾" });
    } catch (err) {
        res.status(500).json({ message: "Error Saving Quiz" });
    }
});

// 2. Get All Quizzes
app.get('/quizzes', async (req, res) => {
    try {
        const quizzes = await Quiz.find(); // DB la irunthu edukurom
        res.json(quizzes);
    } catch (err) {
        res.status(500).json({ message: "Error Fetching Quizzes" });
    }
});

// 3. Delete Quiz
app.delete('/quizzes/:id', async (req, res) => {
    try {
        await Quiz.findByIdAndDelete(req.params.id);
        res.json({ message: "Quiz Deleted! 🗑️" });
    } catch (err) {
        res.status(500).json({ message: "Error Deleting" });
    }
});

// Start Server
app.listen(5000, () => {
    console.log("🔥 Server running on port 5000");
});