import { useEffect, useState } from "react";
import { api } from "../lib/api";
import BehaviorGauge from "../components/BehaviorGauge";
import PortfolioPie from "../components/PortfolioPie";
import InsightCard from "../components/InsightCard";

export default function Dashboard() {
  const userId =
    typeof window !== "undefined" ? localStorage.getItem("userId") : null;

  const [data, setData] = useState(null);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async (id) => {
    try {
      setLoading(true);
      const [u, b, f] = await Promise.all([
        api.get(`/users/${id}`),
        api.get(`/behavior/${id}`),
        api.get(`/feed/${id}`),
      ]);

      setData({
        user: u.data.user,
        behavior: b.data.behavior,
        portfolio: u.data.portfolio,
      });
      setInsights(f.data.insights || []);
    } catch (err) {
      console.error("Dashboard load error:", err?.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) loadAll(userId);
  }, [userId]);

  const rebalance = async () => {
    try {
      const r = await api.post(`/portfolio/${userId}/rebalance`);
      setData((d) => ({ ...d, portfolio: r.data }));
      // refresh insights/behavior after rebalance if you want:
      const f = await api.get(`/feed/${userId}`);
      setInsights(f.data.insights || []);
    } catch (err) {
      console.error("Rebalance error:", err?.response?.data || err);
    }
  };

  if (!userId) {
    return <div className="p-6">No user. Go to Onboarding first.</div>;
  }

  if (loading || !data) {
    return <div className="p-6">Loading…</div>;
  }

  const discipline = data.behavior?.discipline ?? 0;
  const impulsivity = data.behavior?.impulsivity ?? 0;
  const tags = data.behavior?.tags || [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
      <div className="card">
        <BehaviorGauge score={discipline} label="Discipline" />
        <div className="mt-2 text-sm text-gray-600">
          Impulsivity: <span className="font-medium">{impulsivity}</span>
          {tags.length > 0 && (
            <span className="ml-2">
              • Tags:{" "}
              <span className="font-medium">
                {tags.join(", ")}
              </span>
            </span>
          )}
        </div>
      </div>

      <div className="card">
        <PortfolioPie
          allocation={
            data.portfolio?.allocations || { stocks: 60, bonds: 35, cash: 5 }
          }
        />
      </div>

      <div className="card md:col-span-2">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold">Insights</h3>
          <button className="btn" onClick={rebalance}>
            Rebalance
          </button>
        </div>

        {insights.length === 0 ? (
          <div className="text-sm text-gray-600">No insights yet.</div>
        ) : (
          insights.map((it, i) => (
            <InsightCard key={i} title={it.title} message={it.message} />
          ))
        )}

        <div className="text-xs text-gray-500 mt-2">
          {data.portfolio?.rationale}
        </div>
      </div>
    </div>
  );
}
