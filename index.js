const dotenv = require('dotenv')
dotenv.config()

const mongoose = require('mongoose')
mongoose.connect(process.env.DB)
    .then(() => console.log("Connected to MongoDB"))
    .catch(err => {
        console.error("DB connection error:", err.message);
        process.exit(1); // stop the server if DB fails
    });


const express = require('express')
const { v4: uniqueId } = require('uuid')
const path = require('path')
const multer = require('multer')
const { signup, login, updateImage, fetchImage } = require('./controller/user.controller')
const { createFile, fetchFile, deleteFile, downloadfile } = require('./controller/file.controller')
const fetchdashboard = require('./controller/dashboard.controller')
const verifyToken = require('./controller/token.controller');
const { shareFile, fetchShared } = require('./controller/share.controller');
const AuthMiddleware = require('./middleware/auth.middleware');

const storage = multer.diskStorage({
    destination: (req, file, next) => {
        next(null, 'files/')
    },
    filename: (req, file, next) => {
        const nameArr = file.originalname.split('.')
        const ext = nameArr.pop();
        const name = `${uniqueId()}.${ext}`
        next(null, name)
    }
})
const upload = multer({ storage: storage, limits: { fileSize: 200 * 1000 * 1000 } })  //Multer is a Node.js middleware for handling file uploads
const app = express()
app.listen(process.env.PORT || 8080)

app.use(express.json())
app.use(express.urlencoded({ extended: false }))
app.use(express.static("view"))
const root = process.cwd()

//UI endpoints
const getPath = (fileName) => {
    return path.join(root, "view", fileName)
}

app.get('/signup', (req, res) => {
    const p = getPath("signup.html")
    res.sendFile(p)
});

app.get('/login', (req, res) => {
    const p = getPath("index.html")
    res.sendFile(p)
});

app.get('/', (req, res) => {
    const p = getPath("index.html")
    res.sendFile(p)
});

app.get('/dashboard', (req, res) => {
    const p = getPath("app/dashboard.html")
    res.sendFile(p)
});

app.get('/history', (req, res) => {
    const p = getPath("app/history.html")
    res.sendFile(p)
});
app.get('/files', (req, res) => {
    const p = getPath("app/files.html")
    res.sendFile(p)
});

// API endpoints
app.post('/api/signup', signup)
app.post('/api/login', login)
app.post('/api/file', AuthMiddleware, upload.single('file'), createFile) //Upload.single('file') will be used when only one file is send form the form. 
app.get('/api/file', AuthMiddleware, fetchFile)
app.delete('/api/file/:id', deleteFile)
app.get('/api/file/download/:id', downloadfile)
app.get('/api/dashboard', AuthMiddleware, fetchdashboard)
app.post('/api/token/verify', verifyToken)
app.post('/api/share', AuthMiddleware, shareFile)
app.get('/api/share', AuthMiddleware, fetchShared)
app.post('/api/profile-pic', AuthMiddleware, upload.single('picture'), updateImage)
app.get('/api/profile-pic', AuthMiddleware, fetchImage)

//Not found
app.use((req, res) => {
    res.status(401).json({ message: "Not found" })
})