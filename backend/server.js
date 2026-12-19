require('dotenv').config();
const connectToMongoDB = require('./config/db');
const express = require('express');
const cors = require('cors');   
const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors({
    origin: 'http://localhost:5173'
}));
app.use(express.json());
const authRouter = require('./routes/authRoutes');
app.use('/api/auth', authRouter);
const applicationRoutes = require('./routes/applicationRoutes');
app.use('/api/applications', applicationRoutes);
const taskRoutes = require('./routes/taskRoutes');
app.use('/api/tasks', taskRoutes);



app.get('/', (req, res) => {
    res.send("welcome to InternTrack API");
});

app.get('/about',(req, res) =>{
    res.send("InternTrack helps students manage internship applications and deadlines.");
});

// Mount authentication router at /api/auth


async function startServer() {
    try {
        await connectToMongoDB();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
}

startServer();
