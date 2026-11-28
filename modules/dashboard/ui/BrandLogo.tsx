export function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <a href="#home" aria-label="BDMR home" className={`inline-flex flex-col leading-none ${className}`}>
      <span className="relative text-3xl font-black italic tracking-[-0.09em] text-white sm:text-4xl">
        <span className="absolute -top-1 left-2 h-2 w-20 -rotate-6 rounded-full bg-red-600 sm:w-24" />
        <span className="relative">BDMR</span><sup className="ml-1 align-top text-[8px] not-italic">®</sup>
      </span>
      <span className="mt-1 text-[8px] font-semibold tracking-[0.38em] text-white/85">CRICKET GEAR</span>
    </a>
  );
}
