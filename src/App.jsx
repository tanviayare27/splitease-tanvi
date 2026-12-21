
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  // Authentication
  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");

  // Groups
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groupName, setGroupName] = useState("");
  const [membersText, setMembersText] = useState("");

  // Expenses
  const [expenses, setExpenses] = useState([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [splitBetween, setSplitBetween] = useState([]);

  const [darkMode, setDarkMode] = useState(false);

  const API = "http://localhost:5000";

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setCurrentUser(null);
    setGroups([]);
    setSelectedGroup(null);
    setExpenses([]);
  };

  // HANDLE LOGIN AND REGISTER
  const handleAuth = async () => {
    if (!authEmail.trim() || !authPassword) {
      alert("Please enter email and password");
      return;
    }

    if (authMode === "register" && !authName.trim()) {
      alert("Please enter your name");
      return;
    }

    try {
      const endpoint =
        authMode === "login" ? "login" : "register";

      const body =
        authMode === "login"
          ? {
              email: authEmail.trim(),
              password: authPassword,
            }
          : {
              name: authName.trim(),
              email: authEmail.trim(),
              password: authPassword,
            };

      const response = await fetch(
        `${API}/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

     if (!response.ok) {
  if (authMode === "login" && response.status === 401) {
    setAuthMessage(
      "Hmm... even SplitEasy can't recognize you! 🤔 Try again!"
    );
  } 
  else if (authMode === "register" && response.status === 409) {
    setAuthMessage(
      "Oops! You're already on our guest list! 🎉 Try logging in!"
    );
  } 
  else {
    setAuthMessage(
      "Our money managers are taking a coffee break! ☕ Try again."
    );
  }

  return;
}
      if (!data.token) {
        throw new Error("Server did not return a login token");
      }

      localStorage.setItem("token", data.token);
      setCurrentUser(data.user || null);
      setToken(data.token);
      setAuthMessage(
  "Welcome aboard! Let's split some bills! 💸"
);

      setAuthName("");
      setAuthEmail("");
      setAuthPassword("");
      

      alert(
        authMode === "login"
          ? "Login successful!"
          : "Registration successful!"
      );
    } catch (error) {
      alert(error.message);
    }
  };

  // RESTORE SESSION AND LOAD GROUPS
  useEffect(() => {
    if (!token) return;

    const loadUserAndGroups = async () => {
      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const userResponse = await fetch(
          `${API}/api/auth/me`,
          { headers }
        );

        if (userResponse.status === 401) {
          logout();
          return;
        }

        const userData = await userResponse.json();

        if (!userResponse.ok) {
          throw new Error(userData.message || "Could not load user");
        }

        setCurrentUser(userData.user || userData);

        const groupResponse = await fetch(
          `${API}/api/groups`,
          { headers }
        );

        if (groupResponse.status === 401) {
          logout();
          return;
        }

        const groupData = await groupResponse.json();

        if (!groupResponse.ok) {
          throw new Error(groupData.message || "Could not load groups");
        }

        setGroups(groupData);
      } catch (error) {
        console.error(error);
        alert(error.message);
      }
    };

    loadUserAndGroups();
  }, [token]);

  // LOAD EXPENSES WHEN A GROUP IS SELECTED
  useEffect(() => {
    if (!token || !selectedGroup) {
      setExpenses([]);
      return;
    }

    const loadExpenses = async () => {
      try {
        const response = await fetch(
          `${API}/api/groups/${selectedGroup._id}/expenses`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          logout();
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load expenses");
        }

        setExpenses(
          data.map((expense) => ({
            ...expense,
            id: expense._id,
          }))
        );
      } catch (error) {
        alert(error.message);
      }
    };

    loadExpenses();
  }, [token, selectedGroup]);

  // CREATE GROUP
  const createGroup = async () => {
    const memberNames = membersText
      .split(",")
      .map((member) => member.trim())
      .filter(Boolean);

    const uniqueMembers = [
      ...new Set(memberNames.map((member) => member.toLowerCase())),
    ];

    if (!groupName.trim()) {
      alert("Please enter a group name");
      return;
    }

    if (memberNames.length < 2 || memberNames.length > 6) {
      alert("A group must have 2 to 6 members");
      return;
    }

    if (uniqueMembers.length !== memberNames.length) {
      alert("Please remove duplicate member names");
      return;
    }

    try {
      const response = await fetch(`${API}/api/groups`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: groupName.trim(),
          members: memberNames,
        }),
      });

      if (response.status === 401) {
        logout();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not create group");
      }

      setGroups((previous) => [...previous, data]);
      setSelectedGroup(data);
      setGroupName("");
      setMembersText("");
      setExpenses([]);

      alert("Group created successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  // SELECT GROUP
  const selectGroup = (group) => {
    setSelectedGroup(group);
    setExpenses([]);
    setDescription("");
    setAmount("");
    setPaidBy("");
    setSplitBetween([]);
  };

  // TOGGLE SPLIT MEMBER
  const toggleSplitMember = (member) => {
    setSplitBetween((previous) =>
      previous.includes(member)
        ? previous.filter((person) => person !== member)
        : [...previous, member]
    );
  };

  // ADD EXPENSE
  const addExpense = async () => {
    const members = selectedGroup?.members || [];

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
      const response = await fetch(
        `${API}/api/groups/${selectedGroup._id}/expenses`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            description: description.trim(),
            amount: Number(amount),
            paidBy,
            splitBetween,
          }),
        }
      );

      if (response.status === 401) {
        logout();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not add expense");
      }

      setExpenses((previous) => [
        { ...data, id: data._id },
        ...previous,
      ]);

      setDescription("");
      setAmount("");
      setPaidBy("");
      setSplitBetween([]);
    } catch (error) {
      alert(error.message);
    }
  };

  // DELETE EXPENSE
  const deleteExpense = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/groups/${selectedGroup._id}/expenses/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        logout();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete expense");
      }

      setExpenses((previous) =>
        previous.filter((expense) => expense.id !== id)
      );
    } catch (error) {
      alert(error.message);
    }
  };

  // EDIT EXPENSE
  const editExpense = async (expense) => {
    const newDescription = window.prompt(
      "Enter expense description:",
      expense.description
    );

    if (newDescription === null) return;

    const newAmount = window.prompt(
      "Enter amount:",
      expense.amount
    );

    if (newAmount === null) return;

    if (
      !newDescription.trim() ||
      !Number.isFinite(Number(newAmount)) ||
      Number(newAmount) <= 0
    ) {
      alert("Please enter valid expense details");
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/groups/${selectedGroup._id}/expenses/${expense.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            description: newDescription.trim(),
            amount: Number(newAmount),
            paidBy: expense.paidBy,
            splitBetween: expense.splitBetween,
          }),
        }
      );

      if (response.status === 401) {
        logout();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update expense");
      }

      setExpenses((previous) =>
        previous.map((item) =>
          item.id === expense.id
            ? { ...data, id: data._id }
            : item
        )
      );

      alert("Expense updated successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  // CALCULATE TOTAL
  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  // CALCULATE BALANCES
  const members = selectedGroup?.members || [];

  const balances = members.map((member) => {
    const paid = expenses
      .filter((expense) => expense.paidBy === member)
      .reduce((sum, expense) => sum + Number(expense.amount), 0);

    const share = expenses
      .filter((expense) => expense.splitBetween?.includes(member))
      .reduce(
        (sum, expense) =>
          sum + Number(expense.amount) / expense.splitBetween.length,
        0
      );

    return {
      member,
      paid,
      share,
      balance: paid - share,
    };
  });

  // LOGIN / REGISTER SCREEN
  if (!token) {
    return (
      <div className={`app ${darkMode ? "dark-mode" : ""}`}>
        <div className="auth-container">
          <div className="card auth-card">
            <h1>SplitEasy</h1>
            <p>Share expenses. Stay friends.</p>

            <h2>
              {authMode === "login" ? "Login" : "Create Account"}
            </h2>

            {authMode === "register" && (
              <input
                type="text"
                placeholder="Your Name"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
              />
            )}

            <input
              type="email"
              placeholder="Email"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
            />
            {authMessage && (
  <p className="auth-message">{authMessage}</p>
)}

            <button onClick={handleAuth}>
              {authMode === "login" ? "Login" : "Register"}
            </button>

            <p>
              {authMode === "login"
                ? "Don't have an account?"
                : "Already have an account?"}
            </p>

            <button
              onClick={() =>
                setAuthMode(
                  authMode === "login" ? "register" : "login"
                )
              }
            >
              {authMode === "login"
                ? "Create Account"
                : "Back to Login"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // MAIN APPLICATION
  return (
    <div className={`app ${darkMode ? "dark-mode" : ""}`}>
      <header className="header">
  <div className="header-title">
    <h1>SplitEasy</h1>
    <p className="tagline">Share expenses. Stay friends.</p>
  </div>

  <div className="header-right">

    <button
      className="theme-btn"
      onClick={() => setDarkMode(!darkMode)}
    >
      {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
    </button>

    <button className="remove-btn" onClick={logout}>
      Logout
    </button>
  </div>
</header>

      <main>
        <section className="welcome">
          <h2>Welcome to SplitEasy!</h2>
          <p>
            Manage your group expenses easily and keep track of
            who owes whom.
          </p>
        </section>

        {/* CREATE GROUP */}
        <section className="card">
          <h2>Create a Group</h2>
          <p>Enter a group name and 2–6 member names separated by commas.</p>

          <div className="input-group">
            <input
              type="text"
              placeholder="Group name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />

            <input
              type="text"
              placeholder="Members e.g. Aarav, Rohan, Meera"
              value={membersText}
              onChange={(e) => setMembersText(e.target.value)}
            />

            <button onClick={createGroup}>Create Group</button>
          </div>
        </section>

        {/* MY GROUPS */}
        <section className="card">
          <h2>My Groups</h2>

          {groups.length === 0 ? (
            <p>No groups created yet. Create your first group above.</p>
          ) : (
            <div className="member-list">
              {groups.map((group) => (
                <div className="member" key={group._id}>
                  <span>
                    <strong>{group.name}</strong>
                    {" "}({group.members.length} members)
                  </span>

                  <button onClick={() => selectGroup(group)}>
                    {selectedGroup?._id === group._id
                      ? "Selected"
                      : "Open Group"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SELECTED GROUP */}
        {selectedGroup && (
          <>
            <section className="card">
              <h2>{selectedGroup.name}</h2>
              <p>Group Members: {members.join(", ")}</p>
            </section>

            {/* ADD EXPENSE */}
            <section className="card">
              <h2>Add an Expense</h2>

              <div className="expense-form">
                <input
                  type="text"
                  placeholder="Expense description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />

                <input
                  type="number"
                  placeholder="Amount in ₹"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />

                <select
                  value={paidBy}
                  onChange={(e) => setPaidBy(e.target.value)}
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

                <button onClick={addExpense}>Add Expense</button>
              </div>
            </section>

            {/* EXPENSE HISTORY */}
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
                        <p>
                          Shared by: {expense.splitBetween.join(", ")}
                        </p>
                      </div>

                      <div className="expense-actions">
                        <strong>
                          ₹{Number(expense.amount).toFixed(2)}
                        </strong>

                        <button
                          onClick={() => editExpense(expense)}
                        >
                          Edit
                        </button>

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

            {/* BALANCES */}
            <section className="card">
              <h2>Balances</h2>

              {balances.map((person) => (
                <div className="expense-item" key={person.member}>
                  <div>
                    <strong>{person.member}</strong>
                    <p>Paid: ₹{person.paid.toFixed(2)}</p>
                    <p>Share: ₹{person.share.toFixed(2)}</p>
                  </div>

                  <div className="expense-actions">
                    <strong>
                      {person.balance >= 0 ? "+" : "-"}₹
                      {Math.abs(person.balance).toFixed(2)}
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
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
