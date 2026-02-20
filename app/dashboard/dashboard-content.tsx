"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MetricChart } from "@/components/metric-chart";
import { formatNumber, formatGrowth } from "@/lib/utils";
import {
  LayoutGrid,
  Film,
  TrendingUp,
  Eye,
  Heart,
  Share2,
  AlertTriangle,
} from "lucide-react";

interface DashboardData {
  totalContent: number;
  reelPercentage: number;
  targetReelRatio: number;
  avgViewGrowth: number;
  avgLikeGrowth: number;
  avgShareGrowth: number;
  contents: {
    id: string;
    identifier: string;
    type: string;
    latestViews: number;
    latestLikes: number;
    latestShares: number;
    viewGrowth: number | null;
    likeGrowth: number | null;
    shareGrowth: number | null;
    snapshotCount: number;
  }[];
}

function GrowthCell({ value }: { value: number | null }) {
  if (value === null) return <span className="text-muted-foreground">N/A</span>;
  const isPositive = value >= 0;
  return (
    <span className={isPositive ? "text-emerald-500 font-medium" : "text-red-500 font-medium"}>
      {formatGrowth(value)}
    </span>
  );
}

export function DashboardContent({ data }: { data: DashboardData }) {
  const belowTarget = data.reelPercentage < data.targetReelRatio;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">儀表板</h1>
        <p className="text-muted-foreground">Instagram 內容成效總覽</p>
      </div>

      {/* Alert */}
      {belowTarget && data.totalContent > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Reel 比例警告</AlertTitle>
          <AlertDescription>
            Reel 比例為 {data.reelPercentage}%，低於目標 {data.targetReelRatio}%。建議立即發佈新 Reel 以提升曝光與成長！
          </AlertDescription>
        </Alert>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">總內容數</CardTitle>
            <LayoutGrid className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalContent}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reel 比例</CardTitle>
            <Film className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.reelPercentage}%</div>
            <Progress value={data.reelPercentage} className="mt-2" />
            <p className="mt-1 text-xs text-muted-foreground">
              目標: {data.targetReelRatio}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">平均觀看增長</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.avgViewGrowth > 0 ? "+" : ""}
              {data.avgViewGrowth.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">過去 24 小時</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">平均互動增長</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="text-center">
                <div className="text-lg font-bold">
                  {data.avgLikeGrowth > 0 ? "+" : ""}
                  {data.avgLikeGrowth.toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground">按讚</p>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold">
                  {data.avgShareGrowth > 0 ? "+" : ""}
                  {data.avgShareGrowth.toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground">分享</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">最近內容</CardTitle>
        </CardHeader>
        <CardContent>
          {data.contents.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              尚無內容資料。前往「新增資料」頁面開始追蹤！
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>內容</TableHead>
                  <TableHead>類型</TableHead>
                  <TableHead className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Eye className="h-3.5 w-3.5" /> 觀看
                    </div>
                  </TableHead>
                  <TableHead className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Heart className="h-3.5 w-3.5" /> 按讚
                    </div>
                  </TableHead>
                  <TableHead className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Share2 className="h-3.5 w-3.5" /> 分享
                    </div>
                  </TableHead>
                  <TableHead className="text-right">觀看增長</TableHead>
                  <TableHead className="text-right">按讚增長</TableHead>
                  <TableHead className="text-right">分享增長</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.contents.map((content) => (
                  <TableRow key={content.id}>
                    <TableCell className="font-medium">{content.identifier}</TableCell>
                    <TableCell>
                      <Badge variant={content.type === "reel" ? "reel" : "post"}>
                        {content.type === "reel" ? "Reel" : "Post"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(content.latestViews)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(content.latestLikes)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(content.latestShares)}
                    </TableCell>
                    <TableCell className="text-right">
                      <GrowthCell value={content.viewGrowth} />
                    </TableCell>
                    <TableCell className="text-right">
                      <GrowthCell value={content.likeGrowth} />
                    </TableCell>
                    <TableCell className="text-right">
                      <GrowthCell value={content.shareGrowth} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Chart */}
      {data.contents.length > 0 && (
        <MetricChart
          contents={data.contents.map((c) => ({ id: c.id, identifier: c.identifier }))}
        />
      )}
    </div>
  );
}
