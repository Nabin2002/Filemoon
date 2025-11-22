const { model, Schema } = require('mongoose')
const bcrypt = require('bcrypt')
const userSchema = new Schema({
    image:{
        type: String
    },
    fullname: {
        type: String,
        trim: true,
        required: true,
        lowercase: true
    },
    mobile: {
        type: String,
        trim: true,
        required: true
    },
    email: {
        type: String,
        trim: true,
        required: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "Invalid Message"
        ]
    },
    password: {
        type: String,
        required: true
    }
}, { timestamps: true })

userSchema.pre('save', async function (next) {
    const count = await model('User').countDocuments({ mobile: this.mobile })
    if (count > 0) {
        const err = new Error("Mobile number already exists")
        err.statusCode = 400 
        return next(err)
    }
    next()
})
userSchema.pre('save', async function (next) {
    const count = await model("User").countDocuments({ email: this.email })
    if (count > 0) {
        const err = new Error("Email already exists")
        err.statusCode = 400 
        return next(err)
    }
    next()
})
userSchema.pre('save', async function (next) {
    const encryptedPassword = await bcrypt.hash(this.password.toString(), 12)
    this.password = encryptedPassword
    next()
})
const UserModel = model("User", userSchema)
module.exports = UserModel