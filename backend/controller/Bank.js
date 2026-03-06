import Bank from "../models/Bank.js";


export const getBanks = async(req,res) =>{
    try {
       console.log("getBank")
        const bank = await Bank.find();
        res.json(bank);
    } catch (error) {
        
            res.status(500).json({ message: "Server error" });
   }
}

export const getBankById = async (req, res) => {
    try {
        console.log("getBankById",req.params.id)
        const bank = await Bank.findById(req.params.id);

        if (!bank) {
            return res.status(404).json({ message: "Bank not found" });
        }

        res.json(bank);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

export const getBankBySymbol = async(req,res) =>{
    try {
        console.log("getBankBySymbol")
    const bank = await Bank.findOne({currency:req.params.symbol});
res.json(bank)
    } catch (error) {
       res.status(500).json({ message: "Server error" });
    }
}

export const createBank = async (req, res) => {
    try {
        const newBank = new Bank(req.body);
        const saved = await newBank.save();
        res.json(saved);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};


export const updateBank = async (req, res) => {
    try {
        const updated = await Bank.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Bank not found" });
        }

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};


export const deleteBank = async (req, res) => {
    try {
        await Bank.findByIdAndDelete(req.params.id);
        res.json({ message: "Bank deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};
