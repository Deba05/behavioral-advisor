import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

export default function PortfolioPie({ allocation }) {
  const alloc = allocation || { stocks: 60, bonds: 35, cash: 5 };
  const data = [
    { name: "Stocks", value: alloc.stocks, color: "#38BDF8" },
    { name: "Bonds", value: alloc.bonds, color: "#10B981" },
    { name: "Cash", value: alloc.cash, color: "#F59E0B" },
  ];
  return (
    <PieChart width={320} height={240}>
      <Pie dataKey="value" data={data} cx={160} cy={120} outerRadius={90} label>
        {data.map((e, i) => <Cell key={i} fill={e.color} />)}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  );
}
