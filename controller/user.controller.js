const UserModel = require("../model/user.model");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken')
const path = require('path')

const signup = async (req, res) => {
    try {
        const user = await UserModel.create(req.body)
        res.status(200).json({ message: "Signup Success" })
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message || "Internal Server Error" })
    }
}
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await UserModel.findOne({ email: email })
        if (!user)
            return res.status(404).json({ message: "User doesn't exist" })
        const matchPassword = bcrypt.compareSync(password, user.password)
        if (!matchPassword)
            return res.status(401).json({ message: "Password Invalid" })
        const payload = {
            fullname: user.fullname,
            email: user.email,
            mobile: user.mobile,
            id: user._id
        }
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' })
        res.status(200).json({ message: "Login Successfull", token: token })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
const updateImage = async (req, res) => {
    try {
        const { filename } = req.file
        const user = await UserModel.findByIdAndUpdate(req.user.id, { image: filename })
        if (!user)
            return res.status(401).json({ message: 'Invalid request' })
        res.status(200).json({ image: user.image })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
const fetchImage = async (req, res) => {
    try {
        const { image } = await UserModel.findById(req.user.id)
        const root = process.cwd();
        let file;
        if (!image) {
            file = path.join(root, "view", "images", "avtar.png");
        }
        else {
            file = path.join(root, "files", image);
        }

        // const root = process.cwd()
        // const file = path.join(root, "files", image)
        res.sendFile(file)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
module.exports = { signup, login, updateImage, fetchImage }