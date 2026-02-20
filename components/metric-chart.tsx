"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { getContentChartData } from "@/lib/actions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ContentOption {
  id: string;
  identifier: string;
}

interface ChartDataPoint {
  timestamp: string;
  views: number;
  likes: number;
  shares: number;
}

export function MetricChart({ contents }: { contents: ContentOption[] }) {
  const [selectedId, setSelectedId] = useState<string>("");
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    getContentChartData(selectedId)
      .then((data) => setChartData(data))
      .finally(() => setLoading(false));
  }, [selectedId]);

  const formattedData = chartData.map((d) => ({
    ...d,
    time: new Intl.DateTimeFormat("zh-TW", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(d.timestamp)),
  }));

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle className="text-lg">趨勢圖表</CardTitle>
          <Select value={selectedId} onValueChange={setSelectedId}>
            <SelectTrigger className="w-full sm:w-[250px]">
              <SelectValue placeholder="選擇內容以查看趨勢" />
            </SelectTrigger>
            <SelectContent>
              {contents.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.identifier}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {!selectedId && (
          <div className="flex h-[300px] items-center justify-center text-muted-foreground">
            請選擇一個內容來查看趨勢圖表
          </div>
        )}
        {selectedId && loading && (
          <div className="flex h-[300px] items-center justify-center text-muted-foreground">
            載入中...
          </div>
        )}
        {selectedId && !loading && chartData.length === 0 && (
          <div className="flex h-[300px] items-center justify-center text-muted-foreground">
            此內容尚無足夠資料來顯示圖表
          </div>
        )}
        {selectedId && !loading && chartData.length > 0 && (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={formattedData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="time" className="text-xs" tick={{ fontSize: 12 }} />
              <YAxis className="text-xs" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  color: "hsl(var(--card-foreground))",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="views"
                stroke="hsl(220, 70%, 55%)"
                strokeWidth={2}
                name="觀看數"
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="likes"
                stroke="hsl(350, 70%, 55%)"
                strokeWidth={2}
                name="按讚數"
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="shares"
                stroke="hsl(140, 70%, 45%)"
                strokeWidth={2}
                name="分享數"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
