export function Logo({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex select-none items-start text-[30px] font-extrabold leading-none tracking-[-0.07em] text-ink ${className}`}
      aria-label="coy"
    >
      coy
      <span
        aria-hidden="true"
        className="ml-[3px] mt-[19px] block h-[7px] w-[7px] rounded-full bg-pink"
      />
    </span>
  );
}
