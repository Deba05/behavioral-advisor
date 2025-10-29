import { RadialBarChart, RadialBar, PolarAngleAxis } from "recharts";

export default function BehaviorGauge({ score, label="Behavior Score" }) {
  const val = Math.max(0, Math.min(100, Number.isFinite(score) ? score : 0));
  const data = [{ name: "score", value: val, fill: val>70 ? "#10B981" : val>40 ? "#38BDF8" : "#F43F5E" }];

  return (
    <div className="w-full flex flex-col items-center">
      <RadialBarChart
        width={240}
        height={240}
        innerRadius="70%"
        outerRadius="100%"
        data={data}
        startAngle={180}
        endAngle={0}
      >
        <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
        <RadialBar minAngle={5} background clockWise dataKey="value" cornerRadius={10} />
      </RadialBarChart>
      <div className="text-xl font-semibold mt-2">{label}</div>
      <div className="text-2xl">{val}</div>
    </div>
  );
}
