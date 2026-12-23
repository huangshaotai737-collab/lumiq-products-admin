import { requireStaff } from '@/lib/auth/require-staff';
import { success, failure } from '@/lib/http/result';
export async function GET() {
  try {
    const { userId, role } = await requireStaff(['admin','editor','operations']);
    return success({ userId, role });
  }
  catch (error) { return failure(error); }
}
