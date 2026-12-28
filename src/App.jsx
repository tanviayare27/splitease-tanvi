

import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/sidebar";
import Header from "./components/header";

import Dashboard from "./pages/dashboard";
import Groups from "./pages/groups";
import Expenses from "./pages/expenses";
import Settlements from "./pages/settlements";
import Profile from "./pages/profile";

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
  const [splitMode, setSplitMode] = useState("equal");
  const [customShares, setCustomShares] = useState({});

  // Settlements
  const [settlements, setSettlements] = useState(null);
  const [settlementLoading, setSettlementLoading] = useState(false);

  const [darkMode, setDarkMode] = useState(false);

  const API = "https://splitease-tanvi.onrender.com";

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setCurrentUser(null);
    setGroups([]);
    setSelectedGroup(null);
    setExpenses([]);
  };

// UPDATE PROFILE
const updateProfile = async (updatedName, updatedEmail) => {
  try {
    const response = await fetch(`${API}/api/auth/me`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: updatedName,
        email: updatedEmail,
      }),
    });

    if (response.status === 401) {
      logout();
      return false;
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not update profile");
    }

    setCurrentUser(data.user);

    alert("Profile updated successfully!");
    return true;
  } catch (error) {
    alert(error.message);
    return false;
  }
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

  // LOAD SETTLEMENTS WHEN A GROUP IS SELECTED
useEffect(() => {
  if (!token || !selectedGroup) {
    setSettlements(null);
    return;
  }

  const loadSettlements = async () => {
    try {
      setSettlementLoading(true);

      const response = await fetch(
        `${API}/api/groups/${selectedGroup._id}/settlements`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load settlements");
      }

      setSettlements(data);
    } catch (error) {
      console.error(error);
      setSettlements(null);
    } finally {
      setSettlementLoading(false);
    }
  };

  loadSettlements();
}, [token, selectedGroup, expenses]);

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
  // EDIT GROUP
const editGroup = async (groupId, updatedName, updatedMembers) => {
  try {
    const response = await fetch(`${API}/api/groups/${groupId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: updatedName,
        members: updatedMembers,
      }),
    });

    if (response.status === 401) {
      logout();
      return;
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not update group");
    }

    setGroups((previous) =>
      previous.map((group) =>
        group._id === groupId ? data.group : group
      )
    );

    if (selectedGroup?._id === groupId) {
      setSelectedGroup(data.group);
    }

    alert("Group updated successfully!");
  } catch (error) {
    alert(error.message);
  }
};
// DELETE GROUP
const deleteGroup = async (groupId) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this group? All its expenses will also be deleted."
  );

  if (!confirmDelete) return;

  try {
    const response = await fetch(`${API}/api/groups/${groupId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      logout();
      return;
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not delete group");
    }

    setGroups((previous) =>
      previous.filter((group) => group._id !== groupId)
    );

    if (selectedGroup?._id === groupId) {
      setSelectedGroup(null);
      setExpenses([]);
      setDescription("");
      setAmount("");
      setPaidBy("");
      setSplitBetween([]);
      setCustomShares({});
      setSplitMode("equal");
    }

    alert("Group deleted successfully!");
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
    setCustomShares({});
    setSplitMode("equal");
    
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
    if (splitMode === "custom") {
  const totalShares = splitBetween.reduce(
    (sum, member) => sum + Number(customShares[member] || 0),
    0
  );

  if (
    splitBetween.some(
      (member) =>
        customShares[member] === undefined ||
        customShares[member] === "" ||
        !Number.isFinite(Number(customShares[member])) ||
        Number(customShares[member]) < 0
    ) ||
    Math.round(totalShares * 100) !==
      Math.round(Number(amount) * 100)
  ) {
    alert("Please enter valid shares that add up to the total expense.");
    return;
  }
}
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
            splitDetails:
              splitMode === "custom"
                ? splitBetween.map((member) => ({
                  member,
                  share: Number(customShares[member]),
                  }))
                : [],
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
      setCustomShares({});
      setSplitMode("equal");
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

  const markAsPaid = async (paymentId) => {
  try {
    const response = await fetch(
      `${API}/api/groups/${selectedGroup._id}/settlements/${paymentId}/pay`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not mark payment as paid");
    }

    setSettlements((previous) => ({
      ...previous,
      payments: previous.payments.map((payment) =>
        payment._id === paymentId
          ? { ...payment, isPaid: true }
          : payment
      ),
    }));
  } catch (error) {
    console.error(error);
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
      <div className={`app auth-page ${darkMode ? "dark-mode" : ""}`}>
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
      <div className="dashboard-layout">
        <Sidebar logout={logout} />

        <div className="dashboard-content">
          <Header
            darkMode={darkMode}
            setDarkMode={setDarkMode}
          />

          <main className="dashboard-main">
            <Routes>
              <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
              />

              <Route
                path="/dashboard"
                element={
                  <Dashboard
                    groups={groups}
                    expenses={expenses}
                    total={total}
                    balances={balances}
                    selectedGroup={selectedGroup}
                  />
                }
              />

              <Route
                path="/groups"
                element={
                  <Groups
                    groups={groups}
                    groupName={groupName}
                    setGroupName={setGroupName}
                    membersText={membersText}
                    setMembersText={setMembersText}
                    createGroup={createGroup}
                    selectGroup={selectGroup}
                    editGroup={editGroup}
                    deleteGroup={deleteGroup}
                    selectedGroup={selectedGroup}
                  />
                }
              />

              <Route
                path="/expenses"
                element={
                  <Expenses
                    selectedGroup={selectedGroup}
                    members={members}
                    description={description}
                    setDescription={setDescription}
                    amount={amount}
                    setAmount={setAmount}
                    paidBy={paidBy}
                    setPaidBy={setPaidBy}
                    splitMode={splitMode}
                    setSplitMode={setSplitMode}
                    splitBetween={splitBetween}
                    toggleSplitMember={toggleSplitMember}
                    customShares={customShares}
                    setCustomShares={setCustomShares}
                    addExpense={addExpense}
                    expenses={expenses}
                    editExpense={editExpense}
                    deleteExpense={deleteExpense}
                    total={total}
                  />
                }
              />

              <Route
                path="/settlements"
                element={
                  <Settlements
                    selectedGroup={selectedGroup}
                    balances={balances}
                    settlements={settlements}
                    settlementLoading={settlementLoading}
                    markAsPaid={markAsPaid}
                  />
                }
              />

              <Route
                path="/profile"
                element={
                  <Profile
                    user={currentUser}
                    logout={logout}
                    updateProfile={updateProfile}
                  />
                }
              />

              <Route
                path="*"
                element={<Navigate to="/dashboard" replace />}
              />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
