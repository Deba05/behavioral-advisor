export default function InsightCard({ title, message, time }) {
  return (
    <div className="border rounded-lg p-3 mb-2 bg-white">
      <div className="font-medium">{title}</div>
      <div className="text-sm text-gray-700">{message}</div>
      {time ? <div className="text-xs text-gray-500 mt-1">{time}</div> : null}
    </div>
  );
}
