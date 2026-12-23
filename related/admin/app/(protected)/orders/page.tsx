import "@/features/orders/orders.css";
import { listOrders } from "@/features/orders/service";
import { OrderTable } from "@/features/orders/OrderTable";
import { uuidPattern } from "@/features/waitlist/input";
export default async function Orders({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string | string[] }>;
}) {
  const { customerId } = await searchParams;
  if (customerId !== undefined && (typeof customerId !== "string" || !uuidPattern.test(customerId))) {
    return <p role="alert">會員編號無效，請由會員詳情重新開啟訂單。</p>;
  }
  const search = customerId?.toLowerCase() ?? "";
  const result = await listOrders({
    search,
    status: "all",
    page: 1,
    pageSize: 25,
  });
  if (!result.ok) return <p role="alert">訂單不可用或當前賬號沒有運營權限。</p>;
  return (
    <>
      <h1>訂單運營</h1>
      <p>搜索訂單、查看待支付開放狀態、收件資料和取消記錄，添加內部備註。</p>
      <OrderTable key={search} initial={result.data} initialSearch={search} />
    </>
  );
}
