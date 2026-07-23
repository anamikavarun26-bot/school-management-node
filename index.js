
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
const url = 'mongodb://localhost:27017';
const dbName = 'school'; // आपके डेटाबेस का नाम
let db;

// MongoDB Connect
MongoClient.connect(url)
    .then((client) => {
        db = client.db(dbName);
        console.log('MongoDB Connected Successfully');
    })
    .catch((err) => console.log('DB Connection Error:', err));

// Middleware
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true })); // Form data parse करने के लिए
app.use(express.json()); // JSON Data parse करने के लिए (REST API)

// -------------------------------------------------------------
// 0. Root Route & Student List (UI)
// -------------------------------------------------------------

// Main path ('/') par aane par '/ui' par redirect karega
app.get('/', (req, res) => {
    res.redirect('/ui');
});

// Student List (UI View)
app.get('/ui', async (req, res) => {
    try {
        const collection = db.collection('students');
        const students = await collection.find({}).toArray();
        res.render('students', { students });
    } catch (error) {
        console.error("Error fetching students:", error);
        res.status(500).send("Database Error");
    }
});

// -------------------------------------------------------------
// 1. UI Routes: Add Student
// -------------------------------------------------------------

// Render Add Student Form Page
app.get('/add', (req, res) => {
    res.render('addStudent');
});

// Handle Add Student Form Submission
app.post('/add-student', async (req, res) => {
    try {
        const collection = db.collection('students');
        await collection.insertOne(req.body);
        res.redirect('/ui'); // Record insert karne ke baad student list par bhej do
    } catch (error) {
        console.error("Error adding student:", error);
        res.status(500).send("Error adding student");
    }
});

// -------------------------------------------------------------
// 2. UI Route: Render Update Form with Pre-filled Data
// -------------------------------------------------------------
app.get('/update/:id', async (req, res) => {
    try {
        const collection = db.collection('students');
        const result = await collection.findOne({ _id: new ObjectId(req.params.id) });
        res.render('updateStudent', { result });
    } catch (error) {
        console.error("Error fetching student for update:", error);
        res.status(500).send("Student Not Found");
    }
});

// -------------------------------------------------------------
// 3. UI Route: Handle Form Submit (POST Request for Update)
// -------------------------------------------------------------
app.post('/update/:id', async (req, res) => {
    try {
        const collection = db.collection('students');

        // Filter by ObjectId
        const filter = { _id: new ObjectId(req.params.id) };

        // Update Query ($set)
        const update = { $set: req.body };

        const result = await collection.updateOne(filter, update);

        if (result.modifiedCount > 0 || result.matchedCount > 0) {
            res.redirect('/ui'); // Update hone ke baad wapas UI list par bhej do
        } else {
            res.send("Data Not Updated");
        }
    } catch (error) {
        console.error("Error updating student:", error);
        res.status(500).send("Update Failed");
    }
});

// -------------------------------------------------------------
// 4. UI Route: Delete Student
// -------------------------------------------------------------
app.get('/delete/:id', async (req, res) => {
    try {
        const collection = db.collection('students');
        await collection.deleteOne({ _id: new ObjectId(req.params.id) });
        res.redirect('/ui');
    } catch (error) {
        console.error("Error deleting student:", error);
        res.status(500).send("Delete Failed");
    }
});

// -------------------------------------------------------------
// 5. REST API Route: Handle Put Request (JSON / Thunder Client)
// -------------------------------------------------------------
app.put('/update/:id', async (req, res) => {
    try {
        const collection = db.collection('students');

        const filter = { _id: new ObjectId(req.params.id) };
        const update = { $set: req.body };

        const result = await collection.updateOne(filter, update);

        if (result.modifiedCount > 0 || result.matchedCount > 0) {
            res.send({
                success: true,
                message: "Data Updated",
                updatedData: req.body
            });
        } else {
            res.send({
                success: false,
                message: "Data Not Updated"
            });
        }
    } catch (error) {
        res.status(500).send({ success: false, message: "Internal Server Error" });
    }
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});