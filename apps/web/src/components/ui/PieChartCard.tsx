'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface ChartData {
  name: string;
  value: number;
  color: string;
}

interface PieChartCardProps {
  title: string;
  data: ChartData[];
}

export function PieChartCard({ title, data }: PieChartCardProps) {
  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>

      {/* Table */}
      <table className="w-full mb-4">
        <thead>
          <tr className="border-b">
            <th className="text-left py-2 text-gray-500 font-medium text-sm">類別</th>
            <th className="text-right py-2 text-gray-500 font-medium text-sm">案件數</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={index} className="border-b">
              <td className="py-2 text-sm">{item.name}</td>
              <td className="py-2 text-right text-sm font-medium">{item.value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={0}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
              label={({ value }) => value}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
