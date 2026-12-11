interface TaxHossLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: {
    box: "h-[32px] w-[32px] rounded-[8px] border-[1.5px]",
    tax: "text-[6.5px] tracking-[0.24em] pl-[0.24em]",
    rule: "my-[1.5px] h-[1px] w-[18px]",
    hoss: "text-[6px] tracking-[0.1em] pl-[0.1em]",
  },
  md: {
    box: "h-[38px] w-[38px] rounded-[9px] border-[1.5px]",
    tax: "text-[7.5px] tracking-[0.26em] pl-[0.26em]",
    rule: "my-[2px] h-[1px] w-[22px]",
    hoss: "text-[7px] tracking-[0.12em] pl-[0.12em]",
  },
  lg: {
    box: "h-[56px] w-[56px] rounded-[13px] border-2",
    tax: "text-[11px] tracking-[0.32em] pl-[0.32em]",
    rule: "my-[3.5px] h-[1.5px] w-[32px]",
    hoss: "text-[10px] tracking-[0.15em] pl-[0.15em]",
  },
} as const;

export function TaxHossLogo({
  size = "md",
  className = "",
}: TaxHossLogoProps) {
  const styles = SIZE_CLASSES[size];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 select-none flex-col items-center justify-center border-ink bg-card font-sans shadow-[0_1px_2px_rgba(20,20,19,0.06)] ${styles.box} ${className}`}
    >
      <span className={`font-bold leading-none text-ink ${styles.tax}`}>
        TAX
      </span>
      <span className={`block bg-line ${styles.rule}`} />
      <span className={`font-bold leading-none text-accent ${styles.hoss}`}>
        HOSS
      </span>
    </span>
  );
}
