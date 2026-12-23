import type {ContentField, ContentSnapshot} from '@/lib/generated/platform/content';
import {brandContentReplacements, isActiveBrandContentField} from '@/lib/generated/platform/brand-replacements';
import {fieldValue, fieldContext} from './editor-labels';
import {currentSnapshot} from './current-snapshot';
import manifest from './field-manifest.json';

const mapped = new Set(brandContentReplacements.map(item => item.pathFrom));
const retiredEditorialFields = (manifest.fields as ContentField[]).filter(field =>
  field.path.startsWith('messages.') && field.editable && !field.adminOnly && field.type === 'string' &&
  !isActiveBrandContentField(field.path) && !mapped.has(field.path)
);

// Brand revisions can change the original seed text before an editor ever sees it.
export function archivedDraftCopy(snapshot: ContentSnapshot) {
  return retiredEditorialFields.flatMap(field => {
    const value = fieldValue(snapshot, field.path);
    if (typeof value !== 'string' || !value.trim() || value === field.initialValue || value === fieldValue(currentSnapshot, field.path)) return [];
    return [{path: field.path, context: fieldContext(field, snapshot), value}];
  });
}

export default function ArchivedDraftCopy({snapshot}: {snapshot: ContentSnapshot}) {
  const entries = archivedDraftCopy(snapshot);
  if (entries.length === 0) return null;
  return <details className="panel">
    <summary>查看舊版保留的自訂文案（{entries.length}）</summary>
    <p>這些文字來自已移除的舊版欄位。需要沿用時，可複製到上方對應的新位置。</p>
    <dl>{entries.map(entry => <div key={entry.path}>
      <dt>{entry.context} · <code>{entry.path}</code></dt>
      <dd style={{whiteSpace:'pre-wrap', overflowWrap:'anywhere'}}>{entry.value}</dd>
    </div>)}</dl>
  </details>;
}
