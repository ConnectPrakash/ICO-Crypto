const mongoose = require("mongoose");

const adminSettingSchema = new mongoose.Schema({
  
  referralEnabled: {
    type: Boolean,
    default: true
  },

  signupBonusEnabled: {
    type: Boolean,
    default: false
  },

  signupBonusForNewUser: {
    type: Number,
    default: 0
  },

  signupBonusForSponsor: {
    type: Number,
    default: 0
  },

  tradeCommissionRate: {
    type: Number,
    default: 0.2 
  }

}, { timestamps: true });

module.exports = mongoose.model("AdminSetting", adminSettingSchema);
