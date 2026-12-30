import { useState, useEffect, useRef, useCallback } from "react";

interface CelestialBody {
  name: string;
  color: string;
  diameter: string;
  distance: string;
  period: string;
  type: string;
  temp: string;
  extra?: { label: string; value: string }[];
}

interface PlanetData extends CelestialBody {
  radius: number;
  orbitRadius: number;
  speed: number;
  hasRings?: boolean;
  currentX?: number;
  currentY?: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleSpeed: number;
}

const SUN_DATA: CelestialBody = {
  name: "Солнце",
  color: "#ffcc00",
  diameter: "1 392 700 км",
  distance: "—",
  period: "—",
  type: "Жёлтый карлик (G2V)",
  temp: "5 500°C (поверхность)",
  extra: [
    { label: "Возраст", value: "~4.6 млрд лет" },
    { label: "Масса", value: "1.989 × 10³⁰ кг" },
    { label: "Состав", value: "73% водород, 25% гелий" },
    { label: "Светимость", value: "3.828 × 10²⁶ Вт" },
  ],
};

const planetsData: PlanetData[] = [
  {
    name: "Меркурий",
    color: "#b5b5b5",
    radius: 4,
    orbitRadius: 60,
    speed: 4.15,
    diameter: "4 879 км",
    distance: "57.9 млн км",
    period: "88 дней",
    type: "Скалистая планета",
    temp: "от -180°C до 430°C",
  },
  {
    name: "Венера",
    color: "#e8cda0",
    radius: 7,
    orbitRadius: 95,
    speed: 1.62,
    diameter: "12 104 км",
    distance: "108.2 млн км",
    period: "225 дней",
    type: "Скалистая планета",
    temp: "462°C (средняя)",
  },
  {
    name: "Земля",
    color: "#4a9eff",
    radius: 7.5,
    orbitRadius: 130,
    speed: 1.0,
    diameter: "12 756 км",
    distance: "149.6 млн км",
    period: "365.25 дней",
    type: "Скалистая планета",
    temp: "15°C (средняя)",
  },
  {
    name: "Марс",
    color: "#e05040",
    radius: 5.5,
    orbitRadius: 170,
    speed: 0.53,
    diameter: "6 792 км",
    distance: "227.9 млн км",
    period: "687 дней",
    type: "Скалистая планета",
    temp: "-63°C (средняя)",
  },
  {
    name: "Юпитер",
    color: "#d4a574",
    radius: 18,
    orbitRadius: 240,
    speed: 0.084,
    diameter: "142 984 км",
    distance: "778.6 млн км",
    period: "11.86 лет",
    type: "Газовый гигант",
    temp: "-110°C (облака)",
  },
  {
    name: "Сатурн",
    color: "#f0d8a0",
    radius: 15,
    orbitRadius: 310,
    speed: 0.034,
    diameter: "120 536 км",
    distance: "1 433.5 млн км",
    period: "29.46 лет",
    type: "Газовый гигант",
    temp: "-140°C (облака)",
    hasRings: true,
  },
  {
    name: "Уран",
    color: "#7de8e8",
    radius: 11,
    orbitRadius: 370,
    speed: 0.012,
    diameter: "51 118 км",
    distance: "2 872.5 млн км",
    period: "84.01 лет",
    type: "Ледяной гигант",
    temp: "-195°C (облака)",
  },
  {
    name: "Нептун",
    color: "#4466ff",
    radius: 10,
    orbitRadius: 420,
    speed: 0.006,
    diameter: "49 528 км",
    distance: "4 495.1 млн км",
    period: "164.8 лет",
    type: "Ледяной гигант",
    temp: "-200°C (облака)",
  },
];

function lightenColor(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (num >> 16) + amount);
  const g = Math.min(255, ((num >> 8) & 0x00ff) + amount);
  const b = Math.min(255, (num & 0x0000ff) + amount);
  return `rgb(${r}, ${g}, ${b})`;
}

function darkenColor(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, (num >> 16) - amount);
  const g = Math.max(0, ((num >> 8) & 0x00ff) - amount);
  const b = Math.max(0, (num & 0x0000ff) - amount);
  return `rgb(${r}, ${g}, ${b})`;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedPlanet, setSelectedPlanet] = useState<number | null>(null);
  const [isSunSelected, setIsSunSelected] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const timeRef = useRef(0);
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const showOrbitsRef = useRef(showOrbits);
  const showLabelsRef = useRef(showLabels);
  const selectedPlanetRef = useRef(selectedPlanet);
  const isSunSelectedRef = useRef(isSunSelected);
  const planetsRef = useRef<PlanetData[]>(planetsData.map((p) => ({ ...p })));
  const starsRef = useRef<Star[]>([]);
  const animFrameRef = useRef<number>(0);

  // Sync refs
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
  useEffect(() => { speedRef.current = speed; }, [speed]);
  useEffect(() => { showOrbitsRef.current = showOrbits; }, [showOrbits]);
  useEffect(() => { showLabelsRef.current = showLabels; }, [showLabels]);
  useEffect(() => { selectedPlanetRef.current = selectedPlanet; }, [selectedPlanet]);
  useEffect(() => { isSunSelectedRef.current = isSunSelected; }, [isSunSelected]);

  const generateStars = useCallback((w: number, h: number) => {
    const stars: Star[] = [];
    for (let i = 0; i < 300; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 1.5,
        opacity: Math.random() * 0.8 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
      });
    }
    starsRef.current = stars;
  }, []);

  const drawScene = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const time = timeRef.current;
    const planets = planetsRef.current;
    const stars = starsRef.current;

    // Clear and background
    ctx.clearRect(0, 0, w, h);
    const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.7);
    bgGrad.addColorStop(0, "#0a0a2e");
    bgGrad.addColorStop(1, "#000005");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Stars
    stars.forEach((star) => {
      const opacity = star.opacity * (0.7 + 0.3 * Math.sin(time * star.twinkleSpeed));
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
      ctx.fill();
    });

    const cx = w / 2;
    const cy = h / 2;

    // Orbits
    if (showOrbitsRef.current) {
      planets.forEach((planet) => {
        ctx.beginPath();
        ctx.arc(cx, cy, planet.orbitRadius, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(100, 150, 255, 0.12)";
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }

    // Sun
    // Glow
    const sunGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 50);
    sunGlow.addColorStop(0, "rgba(255, 220, 50, 1)");
    sunGlow.addColorStop(0.3, "rgba(255, 180, 0, 0.8)");
    sunGlow.addColorStop(0.6, "rgba(255, 120, 0, 0.3)");
    sunGlow.addColorStop(1, "rgba(255, 80, 0, 0)");
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.fillStyle = sunGlow;
    ctx.fill();

    // Core
    const sunCore = ctx.createRadialGradient(cx, cy, 0, cx, cy, 22);
    sunCore.addColorStop(0, "#fff");
    sunCore.addColorStop(0.3, "#ffee55");
    sunCore.addColorStop(0.7, "#ffaa00");
    sunCore.addColorStop(1, "#ff6600");
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle = sunCore;
    ctx.fill();

    // Corona
    const coronaSize = 35 + Math.sin(time * 0.05) * 3;
    const coronaGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, coronaSize);
    coronaGrad.addColorStop(0, "rgba(255, 200, 50, 0.2)");
    coronaGrad.addColorStop(1, "rgba(255, 150, 0, 0)");
    ctx.beginPath();
    ctx.arc(cx, cy, coronaSize, 0, Math.PI * 2);
    ctx.fillStyle = coronaGrad;
    ctx.fill();

    // Sun selection highlight
    if (isSunSelectedRef.current) {
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Sun label
    if (showLabelsRef.current) {
      ctx.font = "11px 'Segoe UI', sans-serif";
      ctx.fillStyle = "rgba(255, 220, 100, 0.8)";
      ctx.textAlign = "center";
      ctx.fillText("Солнце", cx, cy - 32);
    }

    // Planets sorted by depth
    const sorted = planets.map((p, i) => {
      const angle = time * p.speed * 0.01;
      const y = Math.sin(angle) * p.orbitRadius * 0.4;
      return { planet: p, index: i, depth: y };
    });
    sorted.sort((a, b) => a.depth - b.depth);

    sorted.forEach(({ planet, index, depth: _ }) => {
      const angle = time * planet.speed * 0.01;
      const x = cx + Math.cos(angle) * planet.orbitRadius;
      const y = cy + Math.sin(angle) * planet.orbitRadius * 0.4;

      planet.currentX = x;
      planet.currentY = y;

      const alpha = 0.6 + ((Math.sin(angle) + 1) / 2) * 0.4;

      // Glow
      const glowGrad = ctx.createRadialGradient(x, y, 0, x, y, planet.radius * 2);
      glowGrad.addColorStop(0, planet.color + "40");
      glowGrad.addColorStop(1, "transparent");
      ctx.beginPath();
      ctx.arc(x, y, planet.radius * 2, 0, Math.PI * 2);
      ctx.fillStyle = glowGrad;
      ctx.fill();

      // Rings (Saturn)
      if (planet.hasRings) {
        ctx.beginPath();
        ctx.ellipse(x, y, planet.radius * 2.2, planet.radius * 0.6, 0.3, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(240, 216, 160, 0.5)";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(x, y, planet.radius * 1.8, planet.radius * 0.5, 0.3, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(210, 186, 130, 0.4)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Planet body
      const pGrad = ctx.createRadialGradient(
        x - planet.radius * 0.3, y - planet.radius * 0.3, 0,
        x, y, planet.radius
      );
      pGrad.addColorStop(0, lightenColor(planet.color, 40));
      pGrad.addColorStop(0.7, planet.color);
      pGrad.addColorStop(1, darkenColor(planet.color, 40));

      ctx.beginPath();
      ctx.arc(x, y, planet.radius, 0, Math.PI * 2);
      ctx.fillStyle = pGrad;
      ctx.globalAlpha = alpha;
      ctx.fill();
      ctx.globalAlpha = 1;

      // Earth's moon
      if (planet.name === "Земля") {
        const moonAngle = time * 0.05;
        const moonX = x + Math.cos(moonAngle) * 14;
        const moonY = y + Math.sin(moonAngle) * 6;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 2, 0, Math.PI * 2);
        ctx.fillStyle = "#ccc";
        ctx.fill();
      }

      // Selection highlight
      if (selectedPlanetRef.current === index) {
        ctx.beginPath();
        ctx.arc(x, y, planet.radius + 5, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Labels
      if (showLabelsRef.current) {
        ctx.font = "11px 'Segoe UI', sans-serif";
        ctx.fillStyle = `rgba(200, 220, 255, ${alpha * 0.8})`;
        ctx.textAlign = "center";
        ctx.fillText(planet.name, x, y - planet.radius - 8);
      }
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      generateStars(canvas.width, canvas.height);
    };

    resize();
    window.addEventListener("resize", resize);

    const loop = () => {
      if (isPlayingRef.current) {
        timeRef.current += speedRef.current;
      }
      drawScene(ctx, canvas.width, canvas.height);
      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [drawScene, generateStars]);

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    // Check Sun click first (radius 22 + margin)
    const sunDx = mx - cx;
    const sunDy = my - cy;
    const sunDist = Math.sqrt(sunDx * sunDx + sunDy * sunDy);

    if (sunDist < 30) {
      setIsSunSelected(true);
      setSelectedPlanet(null);
      setShowInfo(true);
      return;
    }

    // Check planet clicks
    let found = -1;
    planetsRef.current.forEach((planet, index) => {
      if (planet.currentX !== undefined && planet.currentY !== undefined) {
        const dx = mx - planet.currentX;
        const dy = my - planet.currentY;
        if (Math.sqrt(dx * dx + dy * dy) < planet.radius + 12) {
          found = index;
        }
      }
    });

    if (found >= 0) {
      setSelectedPlanet(found);
      setIsSunSelected(false);
      setShowInfo(true);
    } else {
      setSelectedPlanet(null);
      setIsSunSelected(false);
      setShowInfo(false);
    }
  }, []);

  const currentBody: CelestialBody | null = isSunSelected
    ? SUN_DATA
    : selectedPlanet !== null
      ? planetsData[selectedPlanet]
      : null;

  const infoRows = currentBody
    ? [
        { label: "Диаметр", value: currentBody.diameter },
        { label: "Расстояние от Солнца", value: currentBody.distance },
        { label: "Орбитальный период", value: currentBody.period },
        { label: "Тип", value: currentBody.type },
        { label: "Температура", value: currentBody.temp },
        ...(currentBody.extra || []),
      ]
    : [];

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="block w-full h-full cursor-pointer"
      />

      {/* Title */}
      <div className="absolute top-5 left-1/2 -translate-x-1/2 text-center pointer-events-none z-10">
        <h1 className="text-2xl font-light tracking-[3px] uppercase text-[rgba(200,220,255,0.9)]"
          style={{ textShadow: "0 0 20px rgba(100, 150, 255, 0.5)" }}>
          Солнечная Система
        </h1>
        <p className="text-[13px] text-[rgba(150,180,255,0.5)] mt-1">
          Нажмите на Солнце или планету для получения информации
        </p>
      </div>

      {/* Info Panel */}
      {showInfo && currentBody && (
        <div className="info-panel-enter absolute top-5 right-5 bg-[rgba(10,10,40,0.92)] border border-[rgba(100,150,255,0.4)] rounded-2xl p-6 min-w-[280px] z-50"
          style={{ backdropFilter: "blur(10px)" }}>
          <button
            onClick={() => { setShowInfo(false); setSelectedPlanet(null); setIsSunSelected(false); }}
            className="absolute top-3 right-4 text-[rgba(200,220,255,0.6)] hover:text-white text-xl transition-colors bg-transparent border-none cursor-pointer"
          >
            ×
          </button>
          <h2 className="text-xl font-medium mb-4 flex items-center gap-2.5">
            <span
              className="inline-block w-4 h-4 rounded-full"
              style={{
                background: isSunSelected
                  ? "radial-gradient(circle, #fff 0%, #ffcc00 50%, #ff6600 100%)"
                  : currentBody.color,
              }}
            />
            {currentBody.name}
          </h2>
          {infoRows.map((row) => (
            <div key={row.label} className="flex justify-between py-2 border-b border-[rgba(100,150,255,0.1)]">
              <span className="text-[13px] text-[rgba(180,200,255,0.7)]">{row.label}</span>
              <span className="text-sm font-medium text-white text-right">{row.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Controls */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-[rgba(10,10,40,0.85)] px-6 py-3 rounded-full border border-[rgba(100,150,255,0.3)] z-50"
        style={{ backdropFilter: "blur(10px)" }}>
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`px-4 py-2 rounded-full text-sm border cursor-pointer transition-all ${
            isPlaying
              ? "bg-[rgba(60,150,255,0.5)] border-[rgba(150,200,255,1)] text-white"
              : "bg-[rgba(60,100,200,0.3)] border-[rgba(100,150,255,0.5)] text-white hover:bg-[rgba(60,100,200,0.6)]"
          }`}
        >
          {isPlaying ? "⏸ Пауза" : "▶ Старт"}
        </button>

        <div className="flex items-center gap-2">
          <label className="text-[13px] text-[rgba(200,220,255,0.8)]">Скорость:</label>
          <input
            type="range"
            min="0.1"
            max="10"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-[120px]"
          />
          <span className="text-[13px] text-[#4a9eff] min-w-[35px]">{speed.toFixed(1)}x</span>
        </div>

        <button
          onClick={() => setShowOrbits(!showOrbits)}
          className={`px-4 py-2 rounded-full text-sm border cursor-pointer transition-all ${
            showOrbits
              ? "bg-[rgba(60,150,255,0.5)] border-[rgba(150,200,255,1)] text-white"
              : "bg-[rgba(60,100,200,0.3)] border-[rgba(100,150,255,0.5)] text-white hover:bg-[rgba(60,100,200,0.6)]"
          }`}
        >
          Орбиты
        </button>

        <button
          onClick={() => setShowLabels(!showLabels)}
          className={`px-4 py-2 rounded-full text-sm border cursor-pointer transition-all ${
            showLabels
              ? "bg-[rgba(60,150,255,0.5)] border-[rgba(150,200,255,1)] text-white"
              : "bg-[rgba(60,100,200,0.3)] border-[rgba(100,150,255,0.5)] text-white hover:bg-[rgba(60,100,200,0.6)]"
          }`}
        >
          Названия
        </button>
      </div>
    </div>
  );
}
