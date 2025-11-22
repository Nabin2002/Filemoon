const {model, Schema, Types} = require("mongoose")

const fileSchema = new Schema({
    user:{
        type: Types.ObjectId,
        ref:'User',
        required: true
    },
    filename: {
        type: String,
        trim: true,
        lowercase: true,
        required: true
    },
    path: {
        type: String,
        trim: true,
        lowercase: true,
        required: true
    },
    type: {
        type: String,
        trim: true,
        lowercase: true,
        required: true
    },
    size: {
        type: Number,
        required: true
    }
}, {timestamps: true})

const fileModel = model("File", fileSchema)
module.exports = fileModel