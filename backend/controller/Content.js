import ContentSchema from "../models/ContentSchema.js"

// Create
export const createContent = async(req,res) =>{
    try {

        const newContent = await ContentSchema.create(req.body);

        res.json(newContent);

    } catch (error) {
        console.error(error);
        res.status(500).json({message:"CreateConent Failed"})
    }
}

// Get All
export const getAllContent = async(req,res) =>{
    try {
        const data = await Conent.find();
        res.json(data);
    } catch (error) {
          console.error(error);
        res.status(500).json({message:"GetAllContent Failed"})
    }
}

// get single
export const getContent = async(req,res) => {
    try {
        const data = await ContentSchema.findOne({ sectionName:req.params.section});
        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({message:"GetContent Failed"})
    }
}

// update
export const updateContent = async(req,res) =>{
    try {
        const updated = await ContentSchema.findByIdAndUpdate(req.params.id, req.body, {new:true});

        res.json(updated);
    } catch (error) {
        console.error(error);
        res.status(500).json({message:"UpdateContent Failed"});
    }
}

// Delete
export const deleteContent = async(req,res) =>{
    try {
       await ContentSchema.findByIdAndDelete(req.params.id);

        res.json({message:"Deleted Successfully"});
    } catch (error) {
        console.error(error);
        res.status(500).json({message:"DeleteContent Failed"});
    }
}

