
function Settlements({
  selectedGroup,
  balances,
  settlements,
  settlementLoading,
  markAsPaid,
}) {
  if (!selectedGroup) {
    return (
      <div className="page-content">
        <h1>Settlements</h1>
        <p>Please select a group from My Groups first.</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <h1>Balances & Settlements</h1>
        <p>Track who owes money and settle payments.</p>
      </div>

      <div className="card">
        <h2>Member Balances</h2>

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
      </div>

      <div className="card">
        <h2>Settle Up 💸</h2>

        {settlementLoading ? (
          <p>Calculating settlements...</p>
        ) : !settlements ? (
          <p>Unable to load settlement details.</p>
        ) : (
          <>
            <h3>Total Expenses: ₹{settlements.total.toFixed(2)}</h3>
            <h3>
              Share Per Person: ₹
              {settlements.sharePerPerson.toFixed(2)}
            </h3>

            <h3>Suggested Payments</h3>

            {settlements.payments.length === 0 ? (
              <p>All settled! 🎉</p>
            ) : (
              settlements.payments.map((payment, index) => (
                <div className="expense-item" key={payment._id || index}>
                  <div>
                    <strong>{payment.from} pays {payment.to}</strong>
                    <p>₹{Number(payment.amount).toFixed(2)}</p>
                  </div>

                  {payment.isPaid ? (
                    <span>Paid ✓</span>
                  ) : (
                    <button onClick={() => markAsPaid(payment._id)}>
                      Mark as Paid
                    </button>
                  )}
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Settlements;
