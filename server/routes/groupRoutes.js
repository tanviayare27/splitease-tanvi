
const express = require("express");
const Group = require("../models/Group");
const authMiddleware = require("../middleware/authMiddleware");
const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");
const calculateSettlements = require("../utils/settlement");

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


// UPDATE MY GROUP
router.put("/:id", authMiddleware, async (req, res) => {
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

    const { name, members } = req.body;

    if (
      !name ||
      !name.trim() ||
      !Array.isArray(members) ||
      members.length < 2 ||
      members.length > 6 ||
      members.some((member) => !member.trim()) ||
      new Set(members.map((member) => member.trim().toLowerCase())).size !== members.length
    ) {
      return res.status(400).json({
        message: "Enter a group name and 2 to 6 unique members",
      });
    }

    // Check whether removed members are used in existing expenses
    const expenses = await Expense.find({
      group: group._id,
    });

    const newMembers = members.map((member) => member.trim());

    const removedMembers = group.members.filter(
      (member) => !newMembers.includes(member)
    );

    const memberInUse = expenses.some((expense) =>
      removedMembers.some(
        (member) =>
          expense.paidBy === member ||
          expense.splitBetween.includes(member)
      )
    );

    if (memberInUse) {
      return res.status(400).json({
        message: "A member involved in existing expenses cannot be removed.",
      });
    }

    group.name = name.trim();
    group.members = newMembers;

    await group.save();

    res.status(200).json({
      message: "Group updated successfully",
      group,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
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


// GET SETTLEMENTS FOR MY GROUP
router.get("/:id/settlements", authMiddleware, async (req, res) => {
  try {
    // Check group ownership
    const group = await checkGroupOwnership(
      req.params.id,
      req.user.id
    );

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    // Get all group expenses
    const expenses = await Expense.find({
      group: group._id,
    });

    // Calculate total expenses
    const total = expenses.reduce(
      (sum, expense) => sum + Number(expense.amount),
      0
    );

    // Calculate equal share per group member
    const sharePerPerson =
      group.members.length > 0
        ? Math.round((total / group.members.length) * 100) / 100
        : 0;

    // Calculate each member's balance
    const balances = {};

    group.members.forEach((member) => {
      balances[member] = 0;
    });

    expenses.forEach((expense) => {
      const amount = Number(expense.amount);
      const participants = expense.splitBetween;

      if (!participants || participants.length === 0) {
        return;
      }

      balances[expense.paidBy] += amount;

if (expense.splitDetails && expense.splitDetails.length > 0) {
  expense.splitDetails.forEach((item) => {
    if (balances[item.member] !== undefined) {
      balances[item.member] -= Number(item.share);
    }
  });
} else {
  const share = amount / participants.length;

  participants.forEach((member) => {
    if (balances[member] !== undefined) {
      balances[member] -= share;
    }
  });
}
    });

    // Calculate who pays whom
    const calculatedPayments = calculateSettlements(
  group.members,
  expenses
);

const payments = [];

for (const payment of calculatedPayments) {
  let settlement = await Settlement.findOne({
    group: group._id,
    from: payment.from,
    to: payment.to,
    amount: payment.amount,
  });

  if (!settlement) {
    settlement = await Settlement.create({
      group: group._id,
      from: payment.from,
      to: payment.to,
      amount: payment.amount,
      isPaid: false,
    });
  }

  payments.push({
    ...payment,
    _id: settlement._id,
    isPaid: settlement.isPaid,
  });
}

    res.status(200).json({
      total: Math.round(total * 100) / 100,
      sharePerPerson,
      balances,
      payments,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// MARK SETTLEMENT AS PAID
router.put(
  "/:id/settlements/:settlementId/pay",
  authMiddleware,
  async (req, res) => {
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

      const settlement = await Settlement.findOneAndUpdate(
        {
          _id: req.params.settlementId,
          group: group._id,
        },
        {
          isPaid: true,
        },
        {
          new: true,
          runValidators: true,
        }
      );

      if (!settlement) {
        return res.status(404).json({
          message: "Settlement not found",
        });
      }

      res.status(200).json({
        message: "Payment marked as paid",
        settlement,
      });
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
);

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

    const { description, amount, paidBy, splitBetween, splitDetails } = req.body;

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

    if (splitDetails && splitDetails.length > 0) {
  const totalShares = splitDetails.reduce(
    (sum, item) => sum + Number(item.share),
    0
  );

  const validMembers = splitDetails.every(
    (item) =>
      splitBetween.includes(item.member) &&
      Number.isFinite(Number(item.share)) &&
      Number(item.share) >= 0
  );

  if (
    !validMembers ||
    splitDetails.length !== splitBetween.length ||
    Math.round(totalShares * 100) !==
      Math.round(Number(amount) * 100)
  ) {
    return res.status(400).json({
      message: "Please enter valid shares that add up to the expense amount",
    });
  }
}

    const newExpense = await Expense.create({
  group: group._id,
  description,
  amount: Number(amount),
  paidBy,
  splitBetween,
  splitDetails:
    splitDetails && splitDetails.length > 0
      ? splitDetails
      : [],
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
