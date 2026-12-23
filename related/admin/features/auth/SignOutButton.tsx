'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminIcon } from '@/features/shell/AdminIcon';

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  async function signOut() {
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/auth/signout', { method: 'POST', cache: 'no-store' });
      if (response.ok || response.status === 401) {
        router.replace('/login?status=signed-out');
        router.refresh();
        return;
      }
      setError('退出失敗，請重試。');
    } catch {
      setError('網絡連接失敗，請重試。');
    }
    setPending(false);
  }
  return <>
    <button className="account-signout" type="button" data-staff-signout="" onClick={signOut} disabled={pending}>
      <AdminIcon name="signout"/>{pending ? '正在退出…' : '退出登錄'}
    </button>
    {error && <span className="signout-error" role="alert">{error}</span>}
  </>;
}
