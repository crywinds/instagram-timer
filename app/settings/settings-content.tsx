"use client";

import { useTransition } from "react";
import { updateSettings } from "@/lib/actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Save, Loader2, Database, Film, FileText, BarChart3 } from "lucide-react";

interface SettingsProps {
  settings: {
    id: string;
    reelTargetRatio: number;
  };
  stats: {
    contentCount: number;
    snapshotCount: number;
    reelCount: number;
    postCount: number;
  };
}

export function SettingsContent({ settings, stats }: SettingsProps) {
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const result = await updateSettings(formData);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("設定已儲存！");
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">設定</h1>
        <p className="text-muted-foreground">管理應用程式設定和查看資料庫統計</p>
      </div>

      {/* Target Settings */}
      <Card>
        <CardHeader>
          <CardTitle>目標設定</CardTitle>
          <CardDescription>設定您的 Instagram 內容策略目標</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reelTargetRatio">目標 Reel 比例 (%)</Label>
              <Input
                id="reelTargetRatio"
                name="reelTargetRatio"
                type="number"
                min="0"
                max="100"
                defaultValue={settings.reelTargetRatio}
                required
              />
              <p className="text-xs text-muted-foreground">
                當 Reel 比例低於此目標時，儀表板將顯示警告提醒
              </p>
            </div>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  儲存中...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  儲存設定
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Database Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            資料庫統計
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 rounded-lg border p-4">
              <BarChart3 className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{stats.contentCount}</p>
                <p className="text-sm text-muted-foreground">總內容數</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-4">
              <Database className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{stats.snapshotCount}</p>
                <p className="text-sm text-muted-foreground">總快照數</p>
              </div>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 rounded-lg border p-4">
              <Film className="h-8 w-8 text-emerald-500" />
              <div>
                <p className="text-2xl font-bold">{stats.reelCount}</p>
                <p className="text-sm text-muted-foreground">Reel 數量</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-4">
              <FileText className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{stats.postCount}</p>
                <p className="text-sm text-muted-foreground">Post 數量</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
