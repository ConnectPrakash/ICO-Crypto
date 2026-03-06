import mongoose from 'mongoose'

const contentSchema = new mongoose.Schema({
    page:{
        type:String,
        required:true
    },
    section:{
        type:String,
        required:true
    },
    title:String,
    subtitle:String,
    description:String,
    image:String,
    buttonText:String,
    buttonLink:String,
    isActive:{
        type:Boolean,
        default:true
    },
    metaTitle:String,
    metaDescription:String,
    updatedAt:{
        type:Date,
        default:Date.now
    }
})

export default mongoose.model("Content",contentSchema);



