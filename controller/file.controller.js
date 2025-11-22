const fileModel = require("../model/file.model");
const fs = require('fs')
const path = require('path');
const ShareModel = require("../model/share.model");

const getType = (type) => {
    const ext = type.split('/').pop();
    if (ext === "x-msdownload")
        return "application/exe"
    if (ext === "vnd.openxmlformats-officedocument.wordprocessingml.document")
        return "application/docx"
    return type
}

const createFile = async (req, res) => {
    try {
        const file = req.file;
        const { filename } = req.body;
        if (!file) {
            return res.status(400).json({ message: "No file uploaded" });
        }
        console.log(file)
        const payload = {
            filename: filename || file.originalname,
            path: `${file.destination}${file.filename}`,
            type: getType(file.mimetype),
            size: file.size,
            user: req.user.id
        }
        const newfile = await fileModel.create(payload)
        res.status(201).json(newfile)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

const fetchFile = async (req, res) => {
    try {
        const { limit } = req.query
        const files = await fileModel.find({ user: req.user.id }).sort({ createdAt: 1 }).limit(limit)
        res.status(200).json(files)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const deleteFile = async (req, res) => {
    try {
        const id = req.params.id;
        console.log(id)
        const deletedFile = await fileModel.findByIdAndDelete(id)
        await ShareModel.deleteMany({file: id});
        if (!deletedFile)
            return res.status(404).json({ message: "File doesn't exist" })
        fs.unlinkSync(deletedFile.path) //removes the physical file from your storage directory.
        res.status(200).json(deletedFile)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

const downloadfile = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await fileModel.findById(id)
        const root = process.cwd()
        const filePath = path.join(root, data.path)
        const filename = data.filename
        const ext = data.path.split('/').pop().split('.').pop()
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.${ext}"`) // This line sets an HTTP response header called Content-Disposition. It tells the browser how to display or download the file. The word "attachment" forces the browser to download the file.
        res.sendFile(filePath, (err) => {
            if (err)
                res.status(404).json({ message: "File doesn't exist" })
        })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

module.exports = {
    createFile,
    fetchFile,
    deleteFile,
    downloadfile
}