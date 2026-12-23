export type Values = Record<string, string>;
export const devices = ["desktop", "tablet", "mobile"] as const;
export const locales = ["zh", "en", "ja"] as const;
export const languages = { zh: "繁中", en: "English", ja: "日本語" };
export const deviceNames = { desktop: "電腦", tablet: "平板", mobile: "手機" };
export type Device = (typeof devices)[number];
export type Locale = (typeof locales)[number];
export interface Field {
  key: string;
  section: string;
  label: string;
  value: string;
}
export interface Schema {
  pages: Record<
    string,
    {
      title: string;
      slug: string;
      fields: Record<Locale, Field[]>;
      slots: string[];
    }
  >;
  assets: Record<
    string,
    {
      label: string;
      default: string;
      video: boolean;
      contain: boolean;
      sizes: Record<Device, number[]>;
    }
  >;
}
export type EventRow = {
  id: number;
  time: string;
  by: string;
  action: string;
  note: string;
};
export type Workspace = {
  revision: number;
  status: string;
  draft: Values;
  live: Values;
  events: EventRow[];
  admin: boolean;
  origin: string;
  publicOrigin?: string;
};
