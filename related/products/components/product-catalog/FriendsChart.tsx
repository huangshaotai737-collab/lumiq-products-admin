import Image from "next/image";
import library from "./media.json";

const gallery = library["TOY-G01"];
const portraits = [
  ["LUMI", gallery.src],
  ["NINI", library["TOY-G03"].src],
  ["NANA", library["TOY-G02"].src],
  ["KABI", gallery.variants.KABI],
  ["BRAVE", gallery.variants.BRAVE],
  ["BOBO", library["TOY-G04"].src],
];
import copy from "./friends-chart.json";

export default function FriendsChart({
  lang,
  toy,
  mediaFor,
  edit,
  data,
  altFor,
}: {
  altFor: (id: string) => string | undefined;
  mediaFor: (id: string, original: string) => string | undefined;
  edit: boolean;
  data: Record<string, string>;
  lang: keyof typeof copy;
  toy: boolean;
}) {
  const t = copy[lang];
  const key = (name: string) =>
    "text:" + (toy ? "toy" : "tablet") + ":" + lang + ":friends:" + name;
  const item = (name: string, value: string) => ({
    "data-edit": edit ? key(name) : undefined,
    children: data[key(name)] ?? value,
  });
  const ids = ["TOY-G01", "TOY-G03", "TOY-G02", "KABI", "BRAVE", "TOY-G04"];
  return (
    <div className="friends-chart" data-toy={toy}>
      <strong>LUMIQ</strong>
      <h4 {...item("title", toy ? t.toy : t.tablet)} />
      <p {...item("subtitle", t.subtitle)} />
      <div className="portraits">
        {portraits.map(([name, src], i) => (
          <div key={name}>
            <Image
              data-edit={edit ? ids[i] : undefined}
              src={mediaFor(ids[i], src)!}
              alt={altFor(ids[i]) ?? ""}
              width={200}
              height={160}
              unoptimized
            />
            <b {...item("name" + i, name)} />
            {toy && <span {...item("quote" + i, t.quotes[i])} />}
            <small {...item("trait" + i, t.traits[i])} />
          </div>
        ))}
      </div>
    </div>
  );
}
