import React from "react";

const Concierge = () => {

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="mx-auto max-w-[1280px] bg-white rounded-2xl shadow overflow-hidden">
                <div className="flex">
                    <div className="flex-1 min-w-0 bg-neutral-50/70">
                        <main className="pt-12 flex flex-col p-4 overflow-x-hidden w-full">
                            <section className="px-4 py-2 w-full overflow-x-hidden">
                                검색 폼 영역
                            </section>
                            <section className="px-4 py-2 w-full overflow-x-hidden">
                                버튼 영역
                            </section>

                            <section className="px-4 py-2 w-full overflow-x-hidden">
                                리스트 영역
                            </section>
                        </main>
                    </div>
                </div>
            </div>
        </div >
    )

}

export default Concierge;