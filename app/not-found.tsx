import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <h2 className="text-4xl font-bold">404</h2>
      <p className="text-muted-foreground">找不到此頁面</p>
      <Button asChild>
        <Link href="/dashboard">返回儀表板</Link>
      </Button>
    </div>
  );
}
