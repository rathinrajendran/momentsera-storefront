interface SectionProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
}

export default function Section({ children, className = "", containerClassName = "" }: SectionProps) {
  return (
    <section className={`${className}`}>
      <div className={`relative z-10 mx-auto max-w-[1800px] px-[5vw] py-20 ${containerClassName}`}>{children}</div>
    </section>
  );
}
