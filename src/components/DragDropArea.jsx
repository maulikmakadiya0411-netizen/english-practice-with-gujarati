import React from 'react';
import { ReactSortable } from 'react-sortablejs';

export default function DragDropArea({ chips, setChips }) {
  if (!chips || chips.length === 0) return null;

  return (
    <ReactSortable
      list={chips}
      setList={setChips}
      animation={150}
      ghostClass="sortable-ghost"
      className="drag-drop-area"
    >
      {chips.map((chip) => (
        <div key={chip.id} className="word-chip">
          {chip.word}
        </div>
      ))}
    </ReactSortable>
  );
}
