const LEGEND = [
  { color: "bg-seatGreen", label: "Available seat" },
  { color: "bg-seatBlue", label: "Selected Seat" },
  { color: "bg-seatGray opacity-60", label: "Unavailable Seat" },
] as const;

const CATEGORIES = [
  { label: "Window Seat", price: "$200", color: "bg-blue-100 text-blue-700" },
  { label: "Aisle Seat", price: "$100", color: "bg-green-100 text-green-700" },
  { label: "Middle Seat", price: "$150", color: "bg-yellow-100 text-yellow-700" },
] as const;

export function SeatLegend() {
  return (
    <div className="space-y-4">
      {/* Seat categories */}
      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-sm text-gray-800 mb-3">Seat categories</h3>
        <ul className="space-y-2">
          {CATEGORIES.map(({ label, price, color }) => (
            <li key={label} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${color}`}>
                  {price}
                </span>
                <span className="text-gray-700">{label}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Seatmap legend */}
      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-sm text-gray-800 mb-3">Seatmap Legend</h3>
        <ul className="space-y-2">
          {LEGEND.map(({ color, label }) => (
            <li key={label} className="flex items-center gap-2 text-sm text-gray-600">
              <span className={`w-5 h-5 rounded-sm shrink-0 ${color}`} />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
