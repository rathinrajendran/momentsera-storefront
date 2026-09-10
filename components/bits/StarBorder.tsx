import React from "react";

type StarBorderProps<T extends React.ElementType = "button"> = {
  as?: T;
  className?: string;
  children?: React.ReactNode;
  color?: string;
  px?: string;
  py?: string;
  speed?: React.CSSProperties["animationDuration"];
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

const StarBorder = <T extends React.ElementType = "button">({
  as,
  className = "",
  color = "white",
  speed = "6s",
  px = "30px",
  py = "12px",
  children,
  ...rest
}: StarBorderProps<T>) => {
  const Component = as || "button";

  return React.createElement(
    Component,
    {
      ...rest,
      className: `star-border-container ${className}`.trim(),
    },
    <>
      <div
        className="border-gradient-bottom"
        style={{
          background: `radial-gradient(circle, ${color}, transparent 10%)`,
          animationDuration: speed,
        }}
      />

      <div
        className="border-gradient-top"
        style={{
          background: `radial-gradient(circle, ${color}, transparent 10%)`,
          animationDuration: speed,
        }}
      />

      <div
        className="inner-content"
        style={{
          padding: `${py} ${px}`,
        }}
      >
        {children}
      </div>
    </>,
  );
};

export default StarBorder;
