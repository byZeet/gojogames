import React from "react";

export default function HomeLoading() {
  return (
    <main className="w-full min-h-screen pt-16">
      <div className="w-full h-[460px] lg:h-[520px] bg-[#18181B] animate-pulse" />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-12">
        <div className="h-7 w-52 bg-[#18181B] rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl bg-[#18181B] border border-white/[0.06] overflow-hidden"
            >
              <div className="aspect-video bg-[#222226] animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-5 w-3/4 bg-[#222226] rounded animate-pulse" />
                <div className="h-4 w-1/2 bg-[#222226] rounded animate-pulse" />
                <div className="h-8 w-full bg-[#222226] rounded-lg animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
