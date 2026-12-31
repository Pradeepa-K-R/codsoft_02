require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// --- DATABASE CONNECTION ---
const DB_LINK = process.env.MONGODB_URI || process.env.MONGO_URI;
let connectionPromise;
async function ensureDatabase() {
    if (!DB_LINK) return false;
    if (mongoose.connection.readyState === 1) return true;
    if (!connectionPromise) {
        connectionPromise = mongoose.connect(DB_LINK, { serverSelectionTimeoutMS: 8000 })
            .then(() => true)
            .catch(error => {
                const category = error?.code === 18 || error?.codeName === 'AuthenticationFailed'
                    ? 'authentication failed'
                    : error?.name === 'MongooseServerSelectionError'
                        ? 'server selection timed out'
                        : 'connection failed';
                console.warn('MongoDB unavailable: ' + category);
                return false;
            })
            .finally(() => { connectionPromise = undefined; });
    }
    return connectionPromise;
}
app.use(async (req, res, next) => {
    if (req.path === '/') return next();
    if (!await ensureDatabase() || mongoose.connection.readyState !== 1) return res.status(503).json({message: "Database unavailable. Configure MONGODB_URI and check connectivity."});
    next();
});

app.get('/health', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    try {
        await mongoose.connection.db.admin().ping();
        return res.status(200).json({ status: 'ok', database: 'connected' });
    } catch {
        return res.status(503).json({ status: 'unavailable', database: 'unavailable' });
    }
});

// --- SCHEMAS ---
const UserSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    pass: { type: String, required: true }
});
const User = mongoose.model('User', UserSchema);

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

// --- ROUTES ---

app.get('/', (req, res) => {
    res.send("Backend is Working on Vercel! 🚀");
});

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

app.post('/quizzes', async (req, res) => {
    try {
        const newQuiz = new Quiz(req.body);
        await newQuiz.save();
        res.json({ message: "Quiz Saved to DB! 💾" });
    } catch (err) {
        res.status(500).json({ message: "Error Saving Quiz" });
    }
});

app.get('/quizzes', async (req, res) => {
    try {
        const quizzes = await Quiz.find();
        res.json(quizzes);
    } catch (err) {
        res.status(500).json({ message: "Error Fetching Quizzes" });
    }
});

app.delete('/quizzes/:id', async (req, res) => {
    try {
        await Quiz.findByIdAndDelete(req.params.id);
        res.json({ message: "Quiz Deleted! 🗑️" });
    } catch (err) {
        res.status(500).json({ message: "Error Deleting" });
    }
});

// --- MUKKIYAMANA MAATRAM (FOR VERCEL) ---
module.exports = app;