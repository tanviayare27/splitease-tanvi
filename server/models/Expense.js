
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema({
  group: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Group",
  required: true,
},
  description: {
    type: String,
    required: true,
  },

  amount: {
    type: Number,
    required: true,
  },

  paidBy: {
    type: String,
    required: true,
  },

  splitBetween: {
    type: [String],
    default: [],
  },

  splitDetails: [
  {
    member: {
      type: String,
      required: true,
    },
    share: {
      type: Number,
      required: true,
      min: 0,
    },
  },
],

  date: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Expense", expenseSchema);
