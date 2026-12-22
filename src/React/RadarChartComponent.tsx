import {
  Radar,
  RadarChart,
  PolarGrid,
  Legend,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";

const data = [
  {
    subject: "Frontend",
    AI: 0,
    Web: 95,
    UIUX: 92,
    fullMark: 100,
  },
  {
    subject: "Backend",
    AI: 75,
    Web: 75,
    UIUX: 0,
    fullMark: 100,
  },
  {
    subject: "Data Mining",
    AI: 90,
    Web: 90,
    UIUX: 0,
    fullMark: 100,
  },
  {
    subject: "Model Training",
    AI: 85,
    Web: 0,
    UIUX: 0,
    fullMark: 100,
  },
  {
    subject: "AI Integration",
    AI: 90,
    Web: 0,
    UIUX: 0,
    fullMark: 100,
  },
  {
    subject: "UI/UX",
    AI: 0,
    Web: 0,
    UIUX: 92,
    fullMark: 100,
  },
];

import { useState, useEffect } from "react";

// On phones the side labels ("AI Integration", "Data Mining") are too wide
// for the screen, so they break onto two lines. Top and bottom labels stay
// on one line because they have room.
const MobileTick = ({
  x,
  y,
  payload,
  textAnchor,
}: {
  x?: number;
  y?: number;
  payload?: { value: string };
  textAnchor?: "start" | "middle" | "end";
}) => {
  const label = String(payload?.value ?? "");
  const lines = textAnchor === "middle" ? [label] : label.split(" ");
  return (
    <text x={x} y={y} textAnchor={textAnchor} fill="#bfc7d5" fontSize={11}>
      {lines.map((line, i) => (
        <tspan
          key={line}
          x={x}
          dy={i === 0 ? (lines.length > 1 ? "-0.2em" : "0.35em") : "1.15em"}
        >
          {line}
        </tspan>
      ))}
    </text>
  );
};

const RadarChartComponent = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <ResponsiveContainer width="100%" height={isMobile ? 300 : 400}>
      <RadarChart
        cx="50%"
        cy={isMobile ? "46%" : "50%"}
        outerRadius={isMobile ? "62%" : "90%"}
        margin={isMobile ? { top: 0, right: 0, bottom: 0, left: 0 } : undefined}
        data={data}
      >
        <PolarGrid />
        <PolarAngleAxis
          dataKey="subject"
          tick={
            isMobile ? <MobileTick /> : { fontSize: 12, fill: "#bfc7d5" }
          }
        />
        {/* The 0-100 scale would sit on top of the shapes on a small chart */}
        <PolarRadiusAxis
          domain={[0, 100]}
          tick={isMobile ? false : { fontSize: 12, fill: "#bfc7d5" }}
          axisLine={!isMobile}
        />

        <Radar
          name="AI"
          dataKey="AI"
          stroke="#394ed4ff"
          fill="#394ed4ff"
          fillOpacity={0.6}
        />

        <Radar
          name="Web"
          dataKey="Web"
          stroke="#7287d4"
          fill="#7287d4"
          fillOpacity={0.6}
        />

        <Radar
          name="UI/UX"
          dataKey="UIUX"
          stroke="#faffffff"
          fill="#faffffff"
          fillOpacity={0.6}
        />

        <Legend
          layout={isMobile ? "horizontal" : "vertical"}
          align={isMobile ? "center" : "right"}
          verticalAlign={isMobile ? "bottom" : "middle"}
          iconSize={isMobile ? 10 : 14}
          wrapperStyle={
            isMobile
              ? { fontSize: 12, paddingTop: 4 }
              : { fontSize: 12, paddingLeft: 22 }
          }
        />
      </RadarChart>
    </ResponsiveContainer>
  );
};

export default RadarChartComponent;
