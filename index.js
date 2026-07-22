const express = require('express');
const { MongoClient } = require('mongodb');
const path = require('path');

const app = express();
const port = 5000;

const url = 'mongodb://localhost:27017';
const dbName = 'school';
const client = new MongoClient(url);

// Views folder setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Body Parser Middleware
app.use(express.urlencoded({ extended: true }));

client.connect().then((connection) => {
    const db = connection.db(dbName);
    console.log("MongoDB Connected Successfully!");

    // Root route
    app.get('/', async (req, res) => {
        const collection = db.collection('students');
        const students = await collection.find({}).toArray();
        res.render('students', { students });
    });

    // 1. GET /add - Form EJS पेज दिखाने के लिए
    app.get('/add', (req, res) => {
        res.render('addStudent');
    });

    // 2. POST /add-student - Form Data डेटाबेस में Save करने के लिए
    app.post('/add-student', async (req, res) => {
        const collection = db.collection('students');
        const result = await collection.insertOne(req.body);
        console.log("Database Result:", result);

        res.redirect('/ui');
    });

    // 3. GET /ui - Student List UI
    app.get('/ui', async (req, res) => {
        const collection = db.collection('students');
        const students = await collection.find({}).toArray();
        res.render('students', { students });
    });

    // 4. GET /api - JSON Data
    app.get('/api', async (req, res) => {
        const collection = db.collection('students');
        const students = await collection.find({}).toArray();
        res.json(students);
    });

    // Server listen
    app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
    });

}).catch((err) => {
    console.error("MongoDB Connection Error:", err);
});