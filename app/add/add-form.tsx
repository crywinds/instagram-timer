"use client";

import { useState, useRef, useTransition } from "react";
import { addMetricData } from "@/lib/actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlusCircle, Loader2, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export function AddForm({ existingIdentifiers }: { existingIdentifiers: string[] }) {
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [type, setType] = useState("reel");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleIdentifierChange = (value: string) => {
    setIdentifier(value);
    if (value.length > 0) {
      const filtered = existingIdentifiers.filter((id) =>
        id.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };

  const selectSuggestion = (value: string) => {
    setIdentifier(value);
    setShowSuggestions(false);
  };

  const handleSubmit = (formData: FormData) => {
    formData.set("identifier", identifier);
    formData.set("type", type);

    startTransition(async () => {
      const result = await addMetricData(formData);
      if (result.error) {
        toast.error(result.error);
      } else {
        setSuccess(true);
        toast.success("資料新增成功！");
      }
    });
  };

  const handleContinue = () => {
    setSuccess(false);
    setIdentifier("");
    setType("reel");
    formRef.current?.reset();
  };

  if (success) {
    return (
      <div className="max-w-lg mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">新增資料</h1>
          <p className="text-muted-foreground">記錄 Instagram 內容的最新數據</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-4 py-8">
              <CheckCircle className="h-16 w-16 text-emerald-500" />
              <h2 className="text-xl font-semibold">新增成功！</h2>
              <p className="text-muted-foreground">資料已成功記錄</p>
              <Button onClick={handleContinue} size="lg">
                <PlusCircle className="h-4 w-4" />
                繼續新增
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">新增資料</h1>
        <p className="text-muted-foreground">記錄 Instagram 內容的最新數據</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>輸入內容數據</CardTitle>
          <CardDescription>
            輸入現有的內容識別碼來新增快照，或輸入新的識別碼來建立新內容
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} action={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="identifier">內容識別碼</Label>
              <div className="relative">
                <Input
                  id="identifier"
                  name="identifier"
                  value={identifier}
                  onChange={(e) => handleIdentifierChange(e.target.value)}
                  onFocus={() => {
                    if (suggestions.length > 0) setShowSuggestions(true);
                  }}
                  onBlur={() => {
                    setTimeout(() => setShowSuggestions(false), 200);
                  }}
                  placeholder='例如: "Reel 2025-02-20" 或簡短標題'
                  required
                />
                {showSuggestions && (
                  <div className="absolute z-10 mt-1 w-full rounded-md border bg-popover shadow-lg">
                    {suggestions.map((s) => (
                      <button
                        type="button"
                        key={s}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-accent transition-colors first:rounded-t-md last:rounded-b-md"
                        onMouseDown={() => selectSuggestion(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>內容類型</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="reel">Reel</SelectItem>
                  <SelectItem value="post">一般帖子</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="views">觀看數</Label>
                <Input
                  id="views"
                  name="views"
                  type="number"
                  min="0"
                  defaultValue="0"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="likes">按讚數</Label>
                <Input
                  id="likes"
                  name="likes"
                  type="number"
                  min="0"
                  defaultValue="0"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shares">分享數</Label>
                <Input
                  id="shares"
                  name="shares"
                  type="number"
                  min="0"
                  defaultValue="0"
                  required
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  儲存中...
                </>
              ) : (
                <>
                  <PlusCircle className="h-4 w-4" />
                  新增資料
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
