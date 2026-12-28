import SpendingChart from "../components/SpendingChart";
import EmojiInput from "../components/EmojiInput";
function Expenses({
  selectedGroup,
  members,
  description,
  setDescription,
  amount,
  setAmount,
  paidBy,
  setPaidBy,
  splitMode,
  setSplitMode,
  splitBetween,
  toggleSplitMember,
  customShares,
  setCustomShares,
  addExpense,
  expenses,
  editExpense,
  deleteExpense,
  total,
}) {
  if (!selectedGroup) {
    return (
      <div className="page-content">
        <h1>Expenses</h1>
        <p>Please select a group from My Groups first.</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <h1>Expenses</h1>
        <p>Manage expenses for {selectedGroup.name}.</p>
      </div>

     
<div className="expenses-top-grid">
  <div className="card">
    <h2>Add an Expense</h2>

    <div className="expense-form">
      <EmojiInput
        placeholder="Expense description"
        value={description}
        onChange={setDescription}
      />

      <input
        type="number"
        placeholder="Amount in ₹"
        min="0.01"
        step="0.01"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
        <option value="">Select who paid</option>
        {members.map((member) => (
          <option key={member} value={member}>{member}</option>
        ))}
      </select>

      <label>Split Type</label>
      <select
        value={splitMode}
        onChange={(e) => setSplitMode(e.target.value)}
      >
        <option value="equal">Equal Split</option>
        <option value="custom">Custom Split</option>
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

      {splitMode === "custom" &&
        splitBetween.map((member) => (
          <div key={member}>
            <label>{member}'s Share (₹)</label>
            <input
              type="number"
              min="0"
              value={customShares[member] || ""}
              onChange={(e) =>
                setCustomShares((previous) => ({
                  ...previous,
                  [member]: e.target.value,
                }))
              }
              placeholder="Enter amount"
            />
          </div>
        ))}

      <button onClick={addExpense}>Add Expense</button>
    </div>
  </div>

  <SpendingChart expenses={expenses} />
</div>

      <div className="card">
        <h2>Expense History</h2>

        {expenses.length === 0 ? (
          <p>No expenses added yet.</p>
        ) : (
          expenses.map((expense) => (
            <div className="expense-item" key={expense.id}>
              <div>
                <strong>{expense.description}</strong>
                <p>Paid by {expense.paidBy}</p>
                <p>Shared by: {expense.splitBetween.join(", ")}</p>
              </div>

              <div className="expense-actions">
                <strong>₹{Number(expense.amount).toFixed(2)}</strong>
                <button onClick={() => editExpense(expense)}>Edit</button>
                <button
                  className="remove-btn"
                  onClick={() => deleteExpense(expense.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}

        <h3>Total Spending: ₹{total.toFixed(2)}</h3>
      </div>
    </div>
  );
}

export default Expenses;
