const { default: mongoose } = require("mongoose")
const fileModel = require("../model/file.model")

const fetchdashboard = async (req, res) => {
    try {
        console.log(req.user.id)
        const report = await fileModel.aggregate([
            {
                // only include files uploaded by the logged-in user
                $match: { user: new mongoose.Types.ObjectId(req.user.id) }
            },
            {
                // group by file type
                $group: {
                    _id: {
                        $arrayElemAt: [
                            { $split: ["$type", "/"] },
                            0
                        ]
                    },
                    totalFiles: { $sum: 1 },
                }
            }
        ])
        res.status(200).json(report)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}


module.exports = fetchdashboard;