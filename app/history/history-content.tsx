"use client";

import { useState, useEffect, useTransition } from "react";
import { getHistoryData } from "@/lib/actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { formatNumber, formatDate } from "@/lib/utils";
import { Search, Filter, Loader2 } from "lucide-react";

interface HistoryRow {
  id: string;
  timestamp: Date;
  identifier: string;
  type: string;
  views: number;
  likes: number;
  shares: number;
}

export function HistoryContent() {
  const [isPending, startTransition] = useTransition();
  const [data, setData] = useState<HistoryRow[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortField, setSortField] = useState<string>("timestamp");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [loaded, setLoaded] = useState(false);

  const fetchData = () => {
    startTransition(async () => {
      const result = await getHistoryData({
        search,
        type: typeFilter,
        dateFrom,
        dateTo,
      });
      setData(result);
      setLoaded(true);
    });
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilter = () => {
    fetchData();
  };

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const sortedData = [...data].sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    switch (sortField) {
      case "timestamp":
        return (new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()) * dir;
      case "identifier":
        return a.identifier.localeCompare(b.identifier) * dir;
      case "views":
        return (a.views - b.views) * dir;
      case "likes":
        return (a.likes - b.likes) * dir;
      case "shares":
        return (a.shares - b.shares) * dir;
      default:
        return 0;
    }
  });

  const SortableHead = ({ field, children }: { field: string; children: React.ReactNode }) => (
    <TableHead
      className="cursor-pointer select-none hover:text-foreground transition-colors"
      onClick={() => toggleSort(field)}
    >
      <div className="flex items-center gap-1">
        {children}
        {sortField === field && <span className="text-xs">{sortDir === "asc" ? "↑" : "↓"}</span>}
      </div>
    </TableHead>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">歷史記錄</h1>
        <p className="text-muted-foreground">所有內容的歷史快照資料</p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Filter className="h-4 w-4" />
            篩選條件
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-2">
              <Label>搜尋內容</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="搜尋識別碼..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>內容類型</Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="reel">Reel</SelectItem>
                  <SelectItem value="post">一般帖子</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>開始日期</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>結束日期</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleFilter} className="w-full" disabled={isPending}>
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                搜尋
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="pt-6">
          {!loaded ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : sortedData.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              沒有找到符合條件的記錄
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                共 {sortedData.length} 筆記錄
              </p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <SortableHead field="timestamp">時間</SortableHead>
                    <SortableHead field="identifier">內容</SortableHead>
                    <TableHead>類型</TableHead>
                    <SortableHead field="views">Views</SortableHead>
                    <SortableHead field="likes">Likes</SortableHead>
                    <SortableHead field="shares">Shares</SortableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="whitespace-nowrap text-sm">
                        {formatDate(new Date(row.timestamp))}
                      </TableCell>
                      <TableCell className="font-medium">{row.identifier}</TableCell>
                      <TableCell>
                        <Badge variant={row.type === "reel" ? "reel" : "post"}>
                          {row.type === "reel" ? "Reel" : "Post"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{formatNumber(row.views)}</TableCell>
                      <TableCell className="text-right">{formatNumber(row.likes)}</TableCell>
                      <TableCell className="text-right">{formatNumber(row.shares)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
