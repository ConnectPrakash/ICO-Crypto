import multer from "multer";
import path from 'path'

const storage = multer.diskStorage({
    destination:(req,file,cb)=>{
        cb(null,"uploads/kyc");
    },
    filename:(req,file,cb) =>{
        cb(null,Date.now() + path.extname(file.originalname));
    }
})

const fileFilter = (req,file,cb) =>{
    const allowedTypes = ['image/jpeg','image/png','image/jpg','application/pdf'];
    console.log("files",file)
    if(allowedTypes.includes(file.mimetype)){
        cb(null,true);
    }
    else{
        cb(new Error("Invalid file type"),false)
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits:{
        fileSize: 10 * 1024 * 1024
    }
});

export default upload;