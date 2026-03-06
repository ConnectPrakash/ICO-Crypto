
import jwt from "jsonwebtoken";
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import Asset from "../models/Asset.js";
import Admin from "../models/Admin.js";

dotenv.config();

const MASTER_EMAIL = "prakashselvaraj9626@gmail.com";
const MASTER_PASSWORD = "Admin@123";

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    let admin = await Admin.findOne({ email });

    /* ======================================
       IF ADMIN DOES NOT EXIST → CREATE IT
    ======================================*/
    if (!admin) {
      if (email !== MASTER_EMAIL || password !== MASTER_PASSWORD) {
        return res.status(401).json({
          message: "Invalid admin credentials",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      admin = await Admin.create({
        email,
        password: hashedPassword,
        role: "ADMIN",
      });

      console.log("Master admin created in DB");
    } else {
      /* ======================================
         IF ADMIN EXISTS → VERIFY PASSWORD
      ======================================*/
      const isMatch = await bcrypt.compare(password, admin.password);

      if (!isMatch) {
        return res.status(401).json({
          message: "Invalid credentials",
        });
      }
    }

    /* ======================================
       GENERATE TOKEN
    ======================================*/
    const token = jwt.sign(
      {
        id: admin._id,
        email: admin.email,
        role: admin.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      token,
      admin: {
        id: admin._id,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createAsset = async (req,res) => {
    const {name, symbol, type, network, minDeposit, image} = req.body;
   
    console.log("Create Asset",req.body)
    if(!name || !symbol || !type)
    {
        return res.status(400).json({message:"Missing required fields"})
    }

    const exists = await Asset.findOne({symbol:symbol.toUpperCase()});

    if(exists){
        return res.status(400).json({message:"Asset already exists"});
    }

    const asset = await Asset.create({
        name,
        symbol,
        type,
        network:type === "crypto" ? network : "",
        minDeposit,
        image
    });

    res.status(201).json(asset);
}

export const getAssets = async (req,res) =>{
    const assets = await Asset.find().sort({createdAt:-1});
    res.json(assets);
}

export const toggleAsset = async(req,res) =>{
    const asset = await Asset.findById(req.params.id);

    if(!asset){
        return res.status(404).json({message:"Asset not found"});
    }

    asset.enabled = !asset.enabled;
    await asset.save();
    
    res.json(asset)
}

export const deleteAsset = async(req,res) =>{
  try {
     const {id} = req.params;

      const asset = await Asset.findById(id);

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    await Asset.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Asset deleted successfully",
    });

  } catch (error) {
    console.error("Delete asset error",error);

    res.status(500).json({
      success:false,
      message:"Server error while deleting asset"
    })
  }
}