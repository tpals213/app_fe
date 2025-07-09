const ShopIndicator = ({ currentStep }) => {
    const steps = [
      { number: 1, label: "사업자번호 인증" },
      { number: 2, label: "필수약관동의" },
      { number: 3, label: "세부업종선택" },
      { number: 4, label: "가입 완료" },
    ];
  
    return (
      <div className="flex items-center gap-2">
        {steps.map(({ number, label }) => {
          const isActive = number === currentStep;
  
          return (
            <div
              key={number}
              className={`flex items-center rounded-full ${
                isActive ? "bg-gray-200 px-2 py-1" : ""
              }`}
            >
              <div
                className={`w-6 h-6 flex items-center justify-center rounded-full text-sm font-semibold
                  ${
                    isActive
                      ? "bg-[#7864F9] text-white"
                      : "bg-gray-300 text-white"
                  }`}
              >
                {number}
              </div>
              {isActive && (
                <span className="pl-2 text-sm text-gray-600 font-medium">
                  {label}
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  };
  export default ShopIndicator;