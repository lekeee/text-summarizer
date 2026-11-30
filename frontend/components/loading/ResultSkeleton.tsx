export default function ResultSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-wrap gap-6">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-3.5 rounded-[20px] bg-surface p-6 shadow-panel">
        <div className="flex justify-between">
          <div className="skeleton h-5 w-[180px]" />
          <div className="skeleton h-9 w-[200px]" />
        </div>
        <div className="skeleton mt-2.5 h-3.5" />
        <div className="skeleton h-3.5" />
        <div className="skeleton h-3.5 w-[92%]" />
        <div className="skeleton h-3.5" />
        <div className="skeleton h-3.5 w-[78%]" />
        <div className="skeleton h-3.5 w-[60%]" />
      </div>
      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4">
        <div className="flex items-center gap-5 rounded-[20px] bg-surface p-6 shadow-panel">
          <div className="skeleton size-[120px] rounded-full!" />
          <div className="flex flex-1 flex-col gap-2.5">
            <div className="skeleton h-3.5" />
            <div className="skeleton h-3.5 w-[70%]" />
            <div className="skeleton h-3.5 w-1/2" />
          </div>
        </div>
        <div className="flex gap-4">
          <div className="skeleton h-[92px] flex-1 rounded-2xl!" />
          <div className="skeleton h-[92px] flex-1 rounded-2xl!" />
        </div>
      </div>
      <div className="flex basis-full flex-col gap-3.5 rounded-[20px] bg-surface p-6 shadow-panel">
        <div className="skeleton h-[18px] w-[220px]" />
        <div className="skeleton h-11" />
      </div>
    </div>
  );
}
