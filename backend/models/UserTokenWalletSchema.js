import mongoose from 'mongoose'

const UserTokenWalletSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        index:true
    },
    projectId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"ICOProject",
        index:true
    },
    totalTokens:{type:Number, default:0},
    availableTokens:{type:Number, default:0},
    lockedTokens:{type:Number, default:0}
},{timestamps:true});

UserTokenWalletSchema.index(
    {userId:1, projectId:1},
    {unique:true}
)

export default mongoose.model(
    "UserTokenWallet",UserTokenWalletSchema
)