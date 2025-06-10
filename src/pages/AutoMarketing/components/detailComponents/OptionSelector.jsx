// OptionSelector.jsx
import React from "react";

const OptionSelector = ({ editingKey, tagMap, selections, onChange }) => {
  if (!editingKey || !tagMap[editingKey]) return null;

  return (
    <div className="grid grid-cols-3 gap-2 pb-6">
      {Object.entries(tagMap[editingKey]).map(([val, label]) => (
        <button
          key={val}
          onClick={() => onChange(editingKey, val)}
          className={`px-3 py-2 rounded-xl border text-sm ${
            selections[editingKey] === val
              ? "bg-[#7864F9] text-white"
              : "bg-white border-gray-300"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default OptionSelector;
