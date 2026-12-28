
const test = require("node:test");
const assert = require("node:assert/strict");

const calculateSettlements = require("./settlement");

// Test 1: Three people
test("Three people - Karan and Riya pay Aman", () => {
  const members = ["Aman", "Riya", "Karan"];

  const expenses = [
    { paidBy: "Aman", amount: 900, splitBetween: members },
    { paidBy: "Riya", amount: 300, splitBetween: members },
  ];

  const result = calculateSettlements(members, expenses);

  assert.deepStrictEqual(result, [
    { from: "Karan", to: "Aman", amount: 400 },
    { from: "Riya", to: "Aman", amount: 100 },
  ]);
});

// Test 2: Four people
test("Four people - settlement requires three payments", () => {
  const members = ["A", "B", "C", "D"];

  const expenses = [
    { paidBy: "A", amount: 1000, splitBetween: members },
    { paidBy: "B", amount: 600, splitBetween: members },
  ];

  const result = calculateSettlements(members, expenses);

  assert.equal(result.length, 3);
});

// Test 3: Everyone paid equally
test("Already even - no payments required", () => {
  const members = ["A", "B", "C"];

  const expenses = [
    { paidBy: "A", amount: 300, splitBetween: members },
    { paidBy: "B", amount: 300, splitBetween: members },
    { paidBy: "C", amount: 300, splitBetween: members },
  ];

  const result = calculateSettlements(members, expenses);

  assert.deepStrictEqual(result, []);
});

// Test 4: No expenses
test("No expenses - returns an empty list", () => {
  const members = ["A", "B", "C"];

  const result = calculateSettlements(members, []);

  assert.deepStrictEqual(result, []);
});
