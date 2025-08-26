import LeftNav from "../CommonComponents/LeftNav";
import TopHeader from "../CommonComponents/TopHeader";
import { SlMagnifier } from "react-icons/sl";

const PAGE_SIZE = 10;

const ExampleContent = () => {
  

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="mx-auto max-w-full bg-white rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_40px_80px_-24px_rgba(0,0,0,0.12)] overflow-hidden">
        <div className="flex">
          {/* Left Nav */}
          <LeftNav activeKey="faq" />

          {/* Right content */}
          <div className="flex-1 min-w-0">
            <TopHeader activeKey="links" />

            <main className="flex flex-col gap-4 p-4 overflow-x-hidden w-full">
              <section className="p-4">
                <div className="flex justify-between items-center pb-4">
                  <h2 className="text-xl font-semibold mb-3">제목</h2>

                </div>

                





              </section>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExampleContent;
