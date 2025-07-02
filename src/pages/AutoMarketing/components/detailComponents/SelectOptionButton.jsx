// SelectionTags.jsx
import React from "react";

const SelectOptionsButton = ({ selectedTags, onEdit }) => (
  <div className="grid grid-cols-4 gap-2 w-full pt-2">
    {selectedTags.map(({ key, label }) => (
      <button
        key={key}
        onClick={() => onEdit(key)}
        className="bg-[#55555580] text-white px-2 py-2 rounded-lg text-sm font-medium text-center whitespace-nowrap"
      >
        {label}
      </button>
    ))}
  </div>
);

export default SelectOptionsButton;
