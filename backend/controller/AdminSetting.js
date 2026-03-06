import AdminSetting from "../models/AdminSetting.js"

export const createDefaultSetting = async () => {
  const existing = await AdminSetting.findOne();

  if (!existing) {
    await AdminSetting.create({
      referralEnabled: true,
      signupBonusEnabled: true,
      signupBonusForNewUser: 100,
      signupBonusForSponsor: 50,
      tradeCommissionRate: 0.2
    });

    console.log("Default Admin Setting Created");
  }
};

export const getDefaultSettings = async(req,res) =>{
    const defaultSettings = await AdminSetting.find();
     console.log("getDefaultSettings",defaultSettings)
    res.json(defaultSettings);
}

