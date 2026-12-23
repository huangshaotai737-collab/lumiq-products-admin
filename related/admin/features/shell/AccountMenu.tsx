'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { SignOutButton } from '@/features/auth/SignOutButton';
import { useHydrated } from '@/lib/use-hydrated';
import { AdminIcon } from './AdminIcon';

export function AccountMenu({ email, roleLabel }: { email?: string; roleLabel: string }) {
  const [open, setOpen] = useState(false);
  const ready = useHydrated();
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: Event) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    }
    document.addEventListener('pointerdown', closeOutside, true);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside, true);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div className="sidebar-account" ref={container}>
      <button className="account-summary account-trigger" type="button" ref={trigger}
        aria-label="帳號選單" title="帳號選單" aria-expanded={open} aria-controls={panelId}
        disabled={!ready} onClick={() => setOpen(value => !value)}>
        <span className="account-avatar" aria-hidden="true">L</span>
        <span className="account-copy"><strong>{roleLabel}</strong><small>LumiQ 管理工作區</small></span>
        <AdminIcon name="chevron" className="account-caret"/>
      </button>
      <section className="account-panel" id={panelId} aria-label="帳號資訊" hidden={!open}>
        <h2>帳號資訊</h2>
        <dl>
          <dt>工作郵箱</dt><dd>{email || '未提供'}</dd>
          <dt>角色</dt><dd>{roleLabel}</dd>
        </dl>
        <SignOutButton/>
      </section>
    </div>
  );
}
