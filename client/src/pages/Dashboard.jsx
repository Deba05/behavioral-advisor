import { useEffect, useState } from "react";
import { api } from "../lib/api";
import BehaviorGauge from "../components/BehaviorGauge";
import PortfolioPie from "../components/PortfolioPie";
import InsightCard from "../components/InsightCard";

export default function Dashboard() {
  const userId = typeof window !== "undefined" ? localStorage.getItem("userId") : null;
  const [data, setData] = useState(null);
  const [insights, setInsights] = useState([]);

  useEffect(() => {
    if (!userId) return;
    (async () => {
      const u = await api.get(`/users/${userId}`);
      const b = await api.get(`/behavior/${userId}`);
      const f = await api.get(`/feed/${userId}`);
      setData({ user: u.data.user, behavior: b.data.behavior, portfolio: u.data.portfolio });
      setInsights(f.data.insights || []);
    })();
  }, [userId]);

  const rebalance = async () => {
    const r = await api.post(`/portfolio/${userId}/rebalance`);
    setData((d) => ({ ...d, portfolio: r.data }));
  };

  if (!userId) return <div className="p-6">No user. Go to Onboarding first.</div>;
  if (!data) return <div className="p-6">Loading…</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
      <div className="card">
        <BehaviorGauge score={data.behavior?.discipline ?? 50} label="Discipline" />
      </div>

      <div className="card">
        <PortfolioPie allocation={data.portfolio?.allocations || { stocks: 60, bonds: 35, cash: 5 }} />
      </div>

      <div className="card md:col-span-2">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold">Insights</h3>
          <button className="btn" onClick={rebalance}>Rebalance</button>
        </div>
        {insights.length === 0 ? (
          <div className="text-sm text-gray-600">No insights yet.</div>
        ) : (
          insights.map((it, i) => <InsightCard key={i} title={it.title} message={it.message} />)
        )}
        <div className="text-xs text-gray-500 mt-2">{data.portfolio?.rationale}</div>
      </div>
    </div>
  );
}
