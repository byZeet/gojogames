import React from "react";

export default function GameDetailLoading() {
  return (
    <main className="min-h-screen bg-[#111113] pt-24 pb-16 px-4 sm:px-6 lg:px-10">
      <div className="max-w-[1280px] mx-auto space-y-6">
        <div className="h-9 w-36 bg-[#18181B] rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-6 rounded-2xl bg-[#18181B] border border-white/[0.08]">
          <div className="lg:col-span-7 space-y-3">
            <div className="aspect-video rounded-xl bg-[#222226] animate-pulse" />
            <div className="grid grid-cols-3 gap-3">
              <div className="aspect-video rounded-lg bg-[#222226] animate-pulse" />
              <div className="aspect-video rounded-lg bg-[#222226] animate-pulse" />
              <div className="aspect-video rounded-lg bg-[#222226] animate-pulse" />
            </div>
          </div>
          <div className="lg:col-span-5 space-y-4">
            <div className="h-8 w-3/4 bg-[#222226] rounded animate-pulse" />
            <div className="h-5 w-1/3 bg-[#222226] rounded animate-pulse" />
            <div className="h-10 w-1/2 bg-[#222226] rounded animate-pulse" />
            <div className="h-24 w-full bg-[#222226] rounded animate-pulse" />
            <div className="h-11 w-full bg-[#222226] rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    </main>
  );
}
