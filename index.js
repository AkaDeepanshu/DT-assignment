import express from 'express';
import dotenv from 'dotenv';
import  {connectDB}  from './config/db.js';
import eventRoutes from './routes/eventRoutes.js'

// Load environment variables
dotenv.config();

const app = express();

// Middleware to parse JSON requests
app.use(express.json());

// Connect to the database
connectDB().then(()=>{
    console.log("DB Connected Successfully");
}).catch(err=>{
    console.log("DB Connection Failed", err);
})


// Routes
app.use('/api/v3/app', eventRoutes);

app.listen(3000,()=>{
    console.log("Server is runnning on port 3000");
})