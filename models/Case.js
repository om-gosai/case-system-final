const mongoose = require("mongoose");

const caseSchema = new mongoose.Schema(
  {
    caseNo: { type: String, required: true },
    name: { type: String, required: true },
    village: { type: String, required: true },
    phone: { type: String, required: true },
    date: { type: String, required: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Case", caseSchema);
