const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const app = express();
const cors = require("cors");
const { prisma } =require('./lib/prisma.ts');
// const serverless = require('serverless-http');

const corsOptions = {
  origin: "*", // Allowed origins
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
  allowedHeaders: "*", // Allow all headers
  credentials: true,
  optionsSuccessStatus: 200, // for legacy browsers
};

app.use(cors(corsOptions));

app.use(express.json({ limit: "2000mb" }));
app.use(express.urlencoded({ extended: true, limit: "2000mb" }));

app.post('/users-add', async (req, res) => {
    try {
        const { name, email } = req.body;
        if (!name || !email) {
            return res.status(400).json({ 
                error: "Name and email are required fields to create a user." 
            });
        }
        const newUser = await prisma.user.create({
            data: {
                name,
                email,
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
            }
        });
        res.status(201).json(newUser);
    } catch (e) {
        console.error("Error creating user:", e);        
        res.status(500).json({ 
            error: 'Failed to create user due to a server error.',
            details: e.message
        });
    }
});

app.get('/get-users', async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            include: {
                posts: {
                    select: { id: true, title: true }
                },
                salaries: {
                    select: { id: true, salaryAmount: true }
                }
            },
        });
        res.status(200).json(users);
    } catch (e) {
        console.error("Error retrieving users:", e);
        res.status(500).json({ 
            error: 'Failed to retrieve users from the database.',
            details: e.message
        });
    }
});

const PORT = process.env.REACT_APP_SERVER_DOMAIN || 5000;


app.get("/", (req, res) => {
  res.json({
    msg: "Hello World",
    status: 200,
  });
});

const server = app.listen(PORT, () => console.log("Server is running at port : " + PORT));
server.timeout = 360000;