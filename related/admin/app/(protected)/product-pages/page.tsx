import { requireStaff } from "@/lib/auth/require-staff";
import { workspace } from "@/features/product-pages/storage";
import Studio from "@/features/product-pages/Studio";

export default async function ProductPages() {
  let initial;
  try {
    const actor = await requireStaff(["admin", "editor"]);
    initial = workspace(actor.role === "admin");
  } catch {
    return (
      <p role="alert">請使用管理員或內容編輯帳號，並確認產品服務已啟動。</p>
    );
  }
  if (initial.origin)
    return <Studio initial={{ ...initial, origin: initial.origin }} />;
  return <p role="alert">尚未設定產品頁網址。</p>;
}
