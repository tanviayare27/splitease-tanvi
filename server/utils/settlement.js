
function calculateSettlements(members, expenses) {
  const balances = {};

  // Initialize everyone's balance
  members.forEach((member) => {
    balances[member] = 0;
  });

  // Calculate each member's balance
  expenses.forEach((expense) => {
    const amount = Number(expense.amount);
    const participants = expense.splitBetween;

    if (!participants || participants.length === 0) {
      return;
    }

    balances[expense.paidBy] += amount;

if (expense.splitDetails && expense.splitDetails.length > 0) {
  expense.splitDetails.forEach((item) => {
    balances[item.member] -= Number(item.share);
  });
} else {
  const share = amount / participants.length;

  participants.forEach((member) => {
    balances[member] -= share;
  });
}
  });

  // Separate creditors and debtors
  const creditors = [];
  const debtors = [];

  members.forEach((member) => {
    const balance = Math.round(balances[member] * 100) / 100;

    if (balance > 0.009) {
      creditors.push({ name: member, amount: balance });
    } else if (balance < -0.009) {
      debtors.push({ name: member, amount: -balance });
    }
  });

  const payments = [];

  // Sort debtors and creditors by highest balance first
    debtors.sort((a, b) => b.amount - a.amount);
    creditors.sort((a, b) => b.amount - a.amount);

  // Match debtors with creditors
  while (debtors.length > 0 && creditors.length > 0) {
    const debtor = debtors[0];
    const creditor = creditors[0];

    const amount = Math.round(
      Math.min(debtor.amount, creditor.amount) * 100
    ) / 100;

    if (amount < 0.01) break;

    payments.push({
      from: debtor.name,
      to: creditor.name,
      amount,
    });

    debtor.amount = Math.round((debtor.amount - amount) * 100) / 100;
    creditor.amount = Math.round((creditor.amount - amount) * 100) / 100;

    if (debtor.amount < 0.01) debtors.shift();
    if (creditor.amount < 0.01) creditors.shift();
  }

  return payments;
}

module.exports = calculateSettlements;
