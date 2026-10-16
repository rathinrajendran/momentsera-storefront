import React from "react";
import styled, { keyframes } from "styled-components";

interface EraLoaderProps {
  width?: number | string;
  height?: number | string;
  inner?: boolean;
}

const fillColors = keyframes`
  0%, 100% {
    fill: #DCE5FA;
  }

  16.66% {
    fill: #C8D6F5;
  }

  33.33% {
    fill: #A9C0EF;
  }

  50% {
    fill: #87A6E3;
  }

  66.66% {
    fill: #668BD2;
  }

  83.33% {
    fill: #456DB8;
  }
`;

const MainWrapper = styled.div<{ $inner: boolean }>`
  justify-content: center;
  background: #ffffff;
  align-items: center;
  position: ${({ $inner }) => ($inner ? "absolute" : "fixed")};
  display: flex;
  z-index: 9999;
  inset: 0;
  height: ${({ $inner }) => ($inner ? "100%" : "100dvh")};
  width: 100%;
`;

const Wrapper = styled.div<{
  $width: number | string;
  $height: number | string;
}>`
  width: ${({ $width }) => (typeof $width === "number" ? `${$width}px` : $width)};

  height: ${({ $height }) => (typeof $height === "number" ? `${$height}px` : $height)};

  svg {
    width: 100%;
    height: ${({ $height }) => ($height === "auto" ? "auto" : "100%")};
    display: block;
    overflow: visible;
  }

  .st0 {
    fill: #dce5fa;
    animation-delay: 0s;
  }
  .st1 {
    fill: #c8d6f5;
    animation-delay: 0.3s;
  }
  .st2 {
    fill: #a9c0ef;
    animation-delay: 0.6s;
  }
  .st3 {
    fill: #87a6e3;
    animation-delay: 0.9s;
  }
  .st4 {
    fill: #668bd2;
    animation-delay: 1.2s;
  }
  .st5 {
    fill: #456db8;
    animation-delay: 1.5s;
  }

  .st0,
  .st1,
  .st2,
  .st3,
  .st4,
  .st5 {
    animation-name: ${fillColors};
    animation-duration: 3s;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .st0,
    .st1,
    .st2,
    .st3,
    .st4,
    .st5 {
      animation: none;
    }
  }
`;

const EraLoader: React.FC<EraLoaderProps> = ({ width = 150, height = "auto", inner = false }) => {
  return (
    <MainWrapper $inner={inner}>
      <Wrapper $width={width} $height={height}>
        <svg
          version="1.1"
          id="OBJECTS"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 2497.49 3968.1"
          role="img"
          aria-label="Loading"
          preserveAspectRatio="xMidYMid meet"
        >
          <path
            className="st0"
            d="M251.41,498.63l760.28-229.19s374.15-128.71,321.84,185.06c0,0-56.35,788.4-631.57,1319.38,0,0-249.47,165.01-430.5-68.45,0,0-337.85-703.94-233.34-953.41,0,0-4.03-168.93,213.17-253.39h.12Z"
          />

          <path
            className="st2"
            d="M509.43,1970.32c127.41,89.92,492.78,307.36,907.14,188.85,27.76-7.95,30.25-46.5,3.68-57.77-103.92-44.01-282.81-137.73-365.49-288.74-18.51-33.81-56.82-51.84-94.55-44.49-35.83,7-80.07,23.96-121.47,62.04-85.18,78.65-198.82,118.98-314.36,109.37-1.19,0-2.49-.24-3.68-.36-17.2-1.42-25.51,20.88-11.27,30.84h0v.24h0Z"
          />

          <path
            className="st1"
            d="M2434.04,270.15c-1.66-6.52-3.2-13.29-4.51-19.93-53.26-265.49-392.18-221.24-566.68-179.6h0c-39.5,9.37-70.58,18.62-88.02,24.32-9.96,3.2-15.54,5.1-15.54,5.1-27.76,8.42-52.91,17.79-75.33,27.76-11.51,5.1-23.25,9.61-35.23,13.52l-70.58,23.37c-66.07,21.83-108.43,86.36-101.78,155.64l6.53,69.75c7.83,83.63,5.58,167.86-6.88,250.78-57.3,376.76-231.32,633.71-231.32,633.71-50.89,87.55-76.63,159.32-89.21,214.12-14.59,63.82-8.07,130.85,18.39,190.63,138.08,311.87,333.7,392.66,498.59,393.13,160.74.47,312.23-75.8,409.15-204.04,543.67-719.12,377.71-1496.01,352.56-1598.27h-.24.12Z"
          />

          <path
            className="st4"
            d="M1958.11,3680.57l-638.1,135s-315.08,79.48-250.54-173.79c0,0,100.83-641.42,608.32-1036.09,0,0,215.55-117.68,347.46,85.77,0,0,227.76,599.54,124.92,796.47,0,0-8.42,138.56-192.06,192.65h0Z"
          />

          <path
            className="st3"
            d="M1842.09,2439.37c-70.23-59.08-274.15-205.11-523.38-156-16.73,3.32-20.05,25.86-4.98,33.69,58.84,30.96,159.2,94.9,200.24,187.67,9.13,20.76,30.72,33.33,53.38,30.72,21.35-2.37,48.16-10.08,74.38-30.37,53.98-41.88,122.66-59.91,190.04-48.52.71,0,1.42.24,2.14.36,10.08,1.78,16.01-11.03,8.07-17.56h.12Z"
          />

          <path
            className="st5"
            d="M101.59,3727.55c.95,5.58,1.78,11.27,2.37,16.96,25.74,225.75,312.23,212.7,460.99,190.16h0c33.69-5.1,60.26-10.68,75.33-14.12,8.54-2.02,13.29-3.2,13.29-3.2,23.84-5.22,45.43-11.15,65.01-17.79,9.96-3.44,20.05-6.29,30.37-8.78l60.62-14.47c56.82-13.52,96.68-64.53,96.21-122.9l-.59-58.72c-.59-70.35,7.12-140.69,23.61-209.14,74.5-310.92,238.32-513.3,238.32-513.3,48.76-69.52,75.33-127.76,89.68-172.6,16.61-52.31,16.01-108.78-2.02-160.74-93.36-270.47-251.02-351.85-388.98-363.95-134.29-11.74-266.32,41.28-356.48,141.64C3.95,2979.13,87.94,3640.24,101.58,3727.55h0Z"
          />
        </svg>
      </Wrapper>
    </MainWrapper>
  );
};

export default EraLoader;
