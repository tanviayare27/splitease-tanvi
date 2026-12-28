
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const groupRoutes = require("./routes/groupRoutes");

dotenv.config();

const app = express();
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "SplitEasy Backend is healthy",
  });
});
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://splitease-tanvi.vercel.app/"
  ],
  credentials: true
}));
const Expense = require("./models/Expense");
const Person = require("./models/Person");
console.log("Person model:", Person);
console.log("Person.find type:", typeof Person.find);

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("SplitEasy Backend is Running!");
});

// GET all expenses
app.get("/api/expenses", async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET all people
app.get("/api/people", async (req, res) => {
  try {
    const people = await Person.find();

    res.status(200).json(people);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

 // DELETE - Remove a person and their expenses
app.delete("/api/people/:id", async (req, res) => {
  try {
    const deletedPerson = await Person.findByIdAndDelete(
      req.params.id
    );

    if (!deletedPerson) {
      return res.status(404).json({
        message: "Person not found",
      });
    }

    // Delete expenses belonging to this person
    await Expense.deleteMany({
      paidBy: deletedPerson.name,
    });

    res.status(200).json({
      message: "Person and their expenses deleted successfully",
      deletedPerson,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// POST - Add a new person
app.post("/api/people", async (req, res) => {
  try {
    const { name } = req.body;

    // Check if name is provided
    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Person name is required",
      });
    }

    // Create a new person
    const newPerson = new Person({
      name: name.trim(),
    });

    // Save person in MongoDB
    const savedPerson = await newPerson.save();

    res.status(201).json(savedPerson);

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Person already exists",
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
});

 // POST a new expense

app.post("/api/expenses", async (req, res) => {
  try {
    const { description, amount, paidBy, splitBetween } = req.body;

    if (!description || !amount || amount <= 0 || !paidBy) {
      return res.status(400).json({
        message: "Please provide valid expense details",
      });
    }

    if (!Array.isArray(splitBetween) || splitBetween.length === 0) {
      return res.status(400).json({
        message: "At least one person must share the expense",
      });
    }

    const personExists = await Person.findOne({ name: paidBy });

    if (!personExists) {
      return res.status(400).json({
        message: "Person does not exist",
      });
    }

    const newExpense = new Expense({
      description,
      amount,
      paidBy,
      splitBetween,
    });

    const savedExpense = await newExpense.save();

    res.status(201).json(savedExpense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT - Update an existing expense

app.put("/api/expenses/:id", async (req, res) => {
  try {
    const { description, amount, paidBy, splitBetween } = req.body;

    if (!description || !amount || amount <= 0 || !paidBy) {
      return res.status(400).json({
        message: "Please provide valid expense details"
      });
    }

    if (!Array.isArray(splitBetween) || splitBetween.length === 0) {
      return res.status(400).json({
        message: "At least one person must share the expense"
      });
    }

    const personExists = await Person.findOne({ name: paidBy });

    if (!personExists) {
      return res.status(400).json({
        message: "Person does not exist"
      });
    }

    const updatedExpense = await Expense.findByIdAndUpdate(
      req.params.id,
      { description, amount, paidBy, splitBetween },
      { new: true, runValidators: true }
    );

    if (!updatedExpense) {
      return res.status(404).json({
        message: "Expense not found"
      });
    }

    res.status(200).json(updatedExpense);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE - Remove an expense
app.delete("/api/expenses/:id", async (req, res) => {
  try {
    const deletedExpense = await Expense.findByIdAndDelete(
      req.params.id
    );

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

// Connect MongoDB and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(5000, () => {
      console.log("Server is running on port 5000");
    });
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error.message);
  });

  