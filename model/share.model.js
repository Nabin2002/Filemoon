const { Schema, model, Types } = require("mongoose");

const shareSchema = new Schema({
    user: {
        type: Types.ObjectId,
        ref: 'User',
        required: true
    },
    receiverEmail: {
        type: String,
        required: true
    },
    file: {
        type: Types.ObjectId,
        ref: 'File',
        required: true
    }
}, { timestamps: true });

const ShareModel = model('Share', shareSchema);
module.exports = ShareModel;
