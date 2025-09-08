const StepIndicator = ({ currentStep }) => {
    const steps = [
      { number: 1, label: "약관동의" },
      { number: 2, label: "본인 인증" },
      { number: 3, label: "가입 완료" },
      { number: 4, label: "매장 정보 등록"}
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
                className={`w-4 h-4 flex items-center justify-center rounded-full text-sm font-semibold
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
  export default StepIndicator;