
const express = require("express");
const Group = require("../models/Group");
const authMiddleware = require("../middleware/authMiddleware");
const Expense = require("../models/Expense");

const router = express.Router();
const checkGroupOwnership = async (groupId, userId) => {
  return await Group.findOne({
    _id: groupId,
    owner: userId,
  });
};

// CREATE GROUP
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, members } = req.body;

    if (!name || !Array.isArray(members) ||
        members.length < 2 || members.length > 6) {
      return res.status(400).json({
        message: "Group name and 2 to 6 members are required",
      });
    }

    const group = await Group.create({
      name,
      members,
      owner: req.user.id,
    });

    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET MY GROUPS
router.get("/", authMiddleware, async (req, res) => {
  try {
    const groups = await Group.find({
      owner: req.user.id,
    });

    res.status(200).json(groups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE MY GROUP
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const group = await Group.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    await Expense.deleteMany({
      group: group._id,
    });

    res.status(200).json({
      message: "Group deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// GET EXPENSES FOR MY GROUP
router.get("/:id/expenses", authMiddleware, async (req, res) => {
  try {
    const group = await checkGroupOwnership(
      req.params.id,
      req.user.id
    );

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const expenses = await Expense.find({
      group: group._id,
    }).sort({ date: -1 });

    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// ADD EXPENSE TO MY GROUP
router.post("/:id/expenses", authMiddleware, async (req, res) => {
  try {
    const group = await checkGroupOwnership(
      req.params.id,
      req.user.id
    );

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const { description, amount, paidBy, splitBetween } = req.body;

    if (
      !description ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !paidBy
    ) {
      return res.status(400).json({
        message: "Please provide valid expense details",
      });
    }

    if (!Array.isArray(splitBetween) || splitBetween.length === 0) {
      return res.status(400).json({
        message: "At least one person must share the expense",
      });
    }

    const newExpense = await Expense.create({
      group: group._id,
      description,
      amount: Number(amount),
      paidBy,
      splitBetween,
    });

    res.status(201).json(newExpense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// UPDATE EXPENSE IN MY GROUP
router.put("/:id/expenses/:expenseId", authMiddleware, async (req, res) => {
  try {
    const group = await checkGroupOwnership(
      req.params.id,
      req.user.id
    );

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const { description, amount, paidBy, splitBetween } = req.body;

    if (
      !description ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !paidBy
    ) {
      return res.status(400).json({
        message: "Please provide valid expense details",
      });
    }

    if (!Array.isArray(splitBetween) || splitBetween.length === 0) {
      return res.status(400).json({
        message: "At least one person must share the expense",
      });
    }

    const updatedExpense = await Expense.findOneAndUpdate(
      {
        _id: req.params.expenseId,
        group: group._id,
      },
      {
        description,
        amount: Number(amount),
        paidBy,
        splitBetween,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedExpense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    res.status(200).json(updatedExpense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE EXPENSE FROM MY GROUP
router.delete("/:id/expenses/:expenseId", authMiddleware, async (req, res) => {
  try {
    const group = await checkGroupOwnership(
      req.params.id,
      req.user.id
    );

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const deletedExpense = await Expense.findOneAndDelete({
      _id: req.params.expenseId,
      group: group._id,
    });

    if (!deletedExpense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    res.status(200).json({
      message: "Expense deleted successfully",
      deletedExpense,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
