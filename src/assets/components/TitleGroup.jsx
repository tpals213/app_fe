// src/assets/components/SectionTitle.jsx
import React from "react";

const SectionTitle = ({ title, subTitle, className }) => {
  return (
    <div className={className}>
      <h2 className="text-t2 text-text-default pb-[8px]">
        {title}
      </h2>
      {subTitle && (
        <p className="text-b1 text-text-subtler">
          {subTitle}
        </p>
      )}
    </div>
  );
};

export default SectionTitle;
