
function Dashboard({ groups, expenses, total, balances, selectedGroup }) {
  return (
    <div className="page-content">
      <div className="page-heading">
        <h1>Dashboard</h1>
        <p>Here's an overview of your expenses.</p>
      </div>

      <div className="summary-cards">
        <div className="summary-card">
          <p>Total Expenses</p>
          <h2>₹{total.toFixed(2)}</h2>
        </div>

        <div className="summary-card">
          <p>My Groups</p>
          <h2>{groups.length}</h2>
        </div>

        <div className="summary-card">
          <p>Total Transactions</p>
          <h2>{expenses.length}</h2>
        </div>
      </div>

      <div className="card">
        <h2>Current Group</h2>
        <p>
          {selectedGroup
            ? selectedGroup.name
            : "No group selected yet."}
        </p>
      </div>

      <div className="card">
        <h2>Recent Expenses</h2>

        {expenses.length === 0 ? (
          <p>No expenses available.</p>
        ) : (
          expenses.slice(0, 5).map((expense) => (
            <div className="expense-item" key={expense.id}>
              <div>
                <strong>{expense.description}</strong>
                <p>Paid by {expense.paidBy}</p>
              </div>
              <strong>₹{Number(expense.amount).toFixed(2)}</strong>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Dashboard;
