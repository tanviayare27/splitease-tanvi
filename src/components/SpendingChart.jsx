
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS = [
  "#65E6A5",
  "#38BDF8",
  "#A78BFA",
  "#F59E0B",
  "#FB7185",
  "#2DD4BF",
];

function SpendingChart({ expenses }) {
  const categoryData = Object.values(
    expenses.reduce((result, expense) => {
      const category = expense.description?.trim() || "Other";

      if (!result[category]) {
        result[category] = {
          name: category,
          value: 0,
        };
      }

      result[category].value += Number(expense.amount) || 0;

      return result;
    }, {})
  );

  return (
    <div className="spending-chart-card">
      <h2>Spending by Category</h2>
      <p>Your expense breakdown</p>

      {categoryData.length === 0 ? (
        <p>No expenses available yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={categoryData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={100}
              paddingAngle={4}
            >
              {categoryData.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip
              formatter={(value) => `₹${Number(value).toFixed(2)}`}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default SpendingChart;
