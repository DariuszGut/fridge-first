import { useState } from 'react';
import type { Item } from '@/domain/types';
import { useStrings } from '@/hooks/use-strings';
import { Button } from './buttons';
import { Group } from './group';
import { NoteField } from './note-field';
import { Sheet } from './sheet';

/** Changing the note without going through the whole form. An empty note removes it. */
export function NoteSheet({ item, onSave, onClose }: { item: Item; onSave: (note: string | null) => void; onClose: () => void }) {
  const t = useStrings();
  const [note, setNote] = useState(item.note ?? '');
  return (
    <Sheet title={t.noteTitle} onClose={onClose}>
      <Group>
        <NoteField plain value={note} onChange={setNote} />
      </Group>
      <Button title={t.save} onPress={() => onSave(note.trim() || null)} style={{ marginTop: 8 }} />
    </Sheet>
  );
}
