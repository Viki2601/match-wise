import { Icon } from "./Icon";
const steps = ["Add your documents", "Review the profile", "Explore your match"];
const compactSteps = ["Add", "Review", "Results"];

export function ProgressSteps({ activeIndex }: { activeIndex: number }) {
  const activeStepClass = (index: number) => index === activeIndex ? "border-accent bg-white text-ink shadow-sm" : "border-transparent text-muted";

  return (
    <nav aria-label="Progress" className="mb-6 grid grid-cols-3 gap-1 rounded-2xl border border-rule bg-[#eef2ef] p-1.5 sm:mb-7">
      {steps.map((label, index) => (
        <div key={label} aria-current={index === activeIndex ? "step" : undefined} className={`flex items-center justify-center gap-2 rounded-xl border px-2 py-2.5 text-center text-xs font-medium transition sm:py-3 sm:text-sm ${activeStepClass(index)}`}>
          <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] ${index === activeIndex ? "bg-accent text-white" : "bg-[#e2e8e4] text-muted"}`}>
            {index < activeIndex ? <Icon name="check" className="h-3.5 w-3.5" /> : index + 1}
          </span>
          <span className="hidden sm:inline">{label}</span>
          <span className="sm:hidden">{compactSteps[index]}</span>
        </div>
      ))}
    </nav>
  );
}