import clsx from "clsx";

const cardBase =
    "w-full text-left rounded-2xl border px-4 py-4 mt-6 transition";
const checkDotBase =
    "w-6 h-6 mt-0.5 rounded-full flex items-center justify-center";

function ShopCard({ selected, onToggle, name, address, category }) {
    return (
        <button
            type="button"
            onClick={onToggle}
            className={clsx(
                cardBase,
                selected ? "bg-[#F3EEFF] border-[#B6A7FF]" : "bg-white border-gray-200"
            )}
        >
            <div className="flex items-start gap-3">
                <div
                    className={clsx(
                        checkDotBase,
                        selected ? "bg-[#7864F9] text-white" : "bg-gray-200 text-gray-400"
                    )}
                >
                    ✓
                </div>
                <div>
                    <p className="font-semibold">{name}</p>
                    <p className="text-sm text-gray-600">{address}</p>
                    <p className="text-sm text-gray-600">업종 : {category}</p>
                </div>
                
            </div>
        </button>
    );
}
export default ShopCard