import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

interface UptimeDonutProps {
  percentage: number;
}

export const UptimeDonut = ({ percentage }: UptimeDonutProps) => {
  const data = [
    { name: "Uptime", value: percentage },
    { name: "Downtime", value: 100 - percentage },
  ];

  const getColor = (value: number) => {
    if (value >= 99) return "hsl(var(--status-up))";
    if (value >= 95) return "hsl(var(--status-warning))";
    return "hsl(var(--status-down))";
  };

  const COLORS = [getColor(percentage), "hsl(var(--muted))"];

  return (
    <div className="flex items-center justify-center">
      <div className="relative">
        <ResponsiveContainer width={250} height={250}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              fill="#8884d8"
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-4xl font-bold" style={{ color: getColor(percentage) }}>
            {percentage}%
          </div>
          <div className="text-sm text-muted-foreground">Uptime</div>
        </div>
      </div>
    </div>
  );
};
