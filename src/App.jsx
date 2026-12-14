
import { useState, useEffect } from "react";
import "./App.css";
function App() {

  // Group members
  const [members, setMembers] = useState([]);
  const [name, setName] = useState("");

  // Expense form fields
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [splitBetween, setSplitBetween] = useState([]);
  const [darkMode, setDarkMode] = useState(false);

  // Expense history
  const [expenses, setExpenses] = useState([]);


// Load saved data from MongoDB when the app opens
useEffect(() => {
  const loadData = async () => {
    try {
      const [peopleResponse, expensesResponse] = await Promise.all([
        fetch("http://localhost:5000/api/people"),
        fetch("http://localhost:5000/api/expenses")
      ]);

      if (!peopleResponse.ok || !expensesResponse.ok) {
        throw new Error("Could not load data");
      }

      const peopleData = await peopleResponse.json();
      const expensesData = await expensesResponse.json();

      setMembers(peopleData.map(person => person.name));

      setExpenses(
        expensesData.map(expense => ({
          ...expense,
          id: expense._id
        }))
      );

    } catch (error) {
      console.error("Loading error:", error);
      alert("Could not load data from the server.");
    }
  };

  loadData();
}, []);

  // Add member

const addMember = async () => {
  const newName = name.trim();

  if (!newName) {
    alert("Please enter a name");
    return;
  }

  if (members.length >= 6) {
    alert("Maximum 6 members allowed");
    return;
  }

  if (members.some(
    member => member.toLowerCase() === newName.toLowerCase()
  )) {
    alert("This member already exists");
    return;
  }

  try {
    const response = await fetch("http://localhost:5000/api/people", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name: newName })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not add member");
    }

    setMembers([...members, data.name]);
    setName("");

  } catch (error) {
    alert(error.message);
  }
};

  // Remove member

const removeMember = async (index) => {
  const memberToRemove = members[index];

  const hasParticipated = expenses.some(
    expense =>
      expense.paidBy === memberToRemove ||
      expense.splitBetween?.includes(memberToRemove)
  );

  if (hasParticipated) {
    alert("This member is involved in existing expenses and cannot be removed.");
    return;
  }

  const personResponse = await fetch("http://localhost:5000/api/people");
  const peopleData = await personResponse.json();

  const person = peopleData.find(p => p.name === memberToRemove);

  if (!person) {
    alert("Member not found in database");
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:5000/api/people/${person._id}`,
      { method: "DELETE" }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not remove member");
    }

    setMembers(members.filter((_, i) => i !== index));

    if (paidBy === memberToRemove) {
      setPaidBy("");
    }

  } catch (error) {
    alert(error.message);
  }
};

  const toggleSplitMember = (member) => {
  if (splitBetween.includes(member)) {
    setSplitBetween(
      splitBetween.filter((person) => person !== member)
    );
  } else {
    setSplitBetween([...splitBetween, member]);
  }
};

  // Add expense
   const addExpense = async () => {
    if (!description.trim()) {
      alert("Please enter expense description");
      return;
    }

    if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    if (!paidBy || !members.includes(paidBy)) {
      alert("Please select who paid");
      return;
    }

    if (splitBetween.length === 0) {
      alert("Please select at least one member");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          description: description.trim(),
          amount: Number(amount),
          paidBy,
          splitBetween
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not add expense");
      }

      setExpenses([...expenses, {
        ...data,
        id: data._id
      }]);

      setDescription("");
      setAmount("");
      setPaidBy("");
      setSplitBetween([]);

    } catch (error) {
      alert(error.message);
    }
  };

  // Delete expense
  
const deleteExpense = async (id) => {
  try {
    const response = await fetch(
      `http://localhost:5000/api/expenses/${id}`,
      {
        method: "DELETE"
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not delete expense");
    }

    setExpenses(expenses.filter(expense => expense.id !== id));

  } catch (error) {
    alert(error.message);
  }
};


  // Calculate total spending
  const total = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  
const balances = members.map((member) => {
  // Calculate the total amount this member paid
  const paid = expenses
    .filter((expense) => expense.paidBy === member)
    .reduce((sum, expense) => sum + expense.amount, 0);

  // Calculate this member's share of all expenses
  const share = expenses
    .filter((expense) => expense.splitBetween?.includes(member))
    .reduce(
      (sum, expense) =>
        sum + expense.amount / expense.splitBetween.length,
      0
    );

  return {
    member: member,
    paid: paid,
    share: share,
    balance: paid - share
  };
});


  return (
    <div className={`app ${darkMode ? "dark-mode" : ""}`}>

      <header className="header">
        <h1>SplitEasy</h1>
        <p>Share expenses. Stay friends.</p>
        <button
      className="theme-btn"
      onClick={() => setDarkMode(!darkMode)}
        >
      {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </header>

      <main>

        <section className="welcome">
          <h2>Welcome to SplitEasy!</h2>
          <p>
            Manage your group expenses easily
            and keep track of who owes whom.
          </p>
        </section>

        {/* Group Setup */}
        <section className="card">

          <h2>Your Group</h2>
          <p>Add 2–6 people to your group.</p>

          <div className="input-group">

            <input
              type="text"
              placeholder="Enter friend's name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />

            <button onClick={addMember}>
              Add Member
            </button>

          </div>

          <div className="member-list">

            {members.map((member, index) => (
              <div className="member" key={member}>

                <span>{member}</span>

                <button
                  className="remove-btn"
                  onClick={() => removeMember(index)}
                >
                  Remove
                </button>

              </div>
            ))}

          </div>

          <p>Total members: {members.length}/6</p>

        </section>

        {/* Add Expense */}
        <section className="card">

          <h2>Add an Expense</h2>

          <div className="expense-form">

            <input
              type="text"
              placeholder="Expense description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />

            <input
              type="number"
              placeholder="Amount in ₹"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />

            <select
              value={paidBy}
              onChange={(event) => setPaidBy(event.target.value)}
            >
              <option value="">Select who paid</option>

              {members.map((member) => (
                <option key={member} value={member}>
                  {member}
                </option>
              ))}

            </select>

            <p>Split this expense between:</p>

            <div className="split-members">
              {members.map((member) => (
                <label key={member}>
                  <input
                    type="checkbox"
                    checked={splitBetween.includes(member)}
                    onChange={() => toggleSplitMember(member)}
                  />
                  {member}
                </label>
              ))}
            </div>

            <button onClick={addExpense}>
              Add Expense
            </button>

          </div>

        </section>

        {/* Expense History */}
        <section className="card">

          <h2>Expense History</h2>

          {expenses.length === 0 ? (
            <p>No expenses added yet.</p>
          ) : (

            <div className="expense-list">

              {expenses.map((expense) => (

                <div className="expense-item" key={expense.id}>

                  <div>
                    <strong>{expense.description}</strong>
                    <p>Paid by {expense.paidBy}</p>
                  </div>

                  <div className="expense-actions">

                    <strong>₹{expense.amount.toFixed(2)}</strong>

                    <button
                      className="remove-btn"
                      onClick={() => deleteExpense(expense.id)}
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

          <h3>Total Spending: ₹{total.toFixed(2)}</h3>

        </section>
        <section className="card">
  <h2>Balances</h2>

  {balances.length === 0 ? (
    <p>Add group members to see balances.</p>
  ) : (
    balances.map((person) => (
      <div className="expense-item" key={person.member}>
        <div>
          <strong>{person.member}</strong>
          <p>Paid: ₹{person.paid.toFixed(2)}</p>
          <p>Share: ₹{person.share.toFixed(2)}</p>
        </div>

        <div className="expense-actions">
          <strong>
            {person.balance > 0
              ? `+₹${person.balance.toFixed(2)}`
              : `-₹${Math.abs(person.balance).toFixed(2)}`}
          </strong>

          <span>
            {person.balance > 0
              ? "Should receive"
              : person.balance < 0
              ? "Owes money"
              : "Settled"}
          </span>
        </div>
      </div>
    ))
  )}
</section>

      </main>

    </div>
  );
}

export default App;
