
const ManualMarketingOptions = ({
    selectedChannel,
    selectedTitle,
    selectedAge,
    selectedStyle,
    onOpenSheet,
}) => {
    return (
        <div className="pt-4">
            <div className="justify-center items-center pb flex w-full">
                <div className="flex flex-row flex-wrap gap-2 pb-4">
                    {[
                        { key: "channel", label: selectedChannel },
                        { key: "title", label: selectedTitle },
                        { key: "age", label: selectedAge },
                        { key: "style", label: selectedStyle },
                    ].map((btn) => (
                        <button
                            key={btn.key}
                            onClick={() => onOpenSheet(btn.key)}
                            className="bg-[#55555580] text-sm px-4 py-2 rounded-lg text-white"
                        >
                            {btn.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ManualMarketingOptions;
