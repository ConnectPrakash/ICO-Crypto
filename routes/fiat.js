import express from 'express'
import axios from 'axios'

const router = express.Router();

router.get("/",async(req,res)=>{
    try{
      const response = await axios.get(
         "https://open.er-api.com/v6/latest/USD"
      );

      const currencies = Object.keys(response.data.rates);

      const formatted = currencies.map((code) => ({
          code,
          name:code
      }));

      res.json(formatted)

    } catch(error) {
        res.status(500).json({message:"Failed to fetch fiat data"})
    }
})

export default router;