import mongoose from "mongoose";

const requestLogSchema = new mongoose.Schema({
    userId:{
        type: String,
        required: true,
    },
    is: {
        type: String,
        require:true,
    },
    endpoints: {
        type: String,
    },

    createdAt:{
        type: Date,
        default: Date.now,
    }
});
export default mongoose.model("RequestLog", requestLogSchema);