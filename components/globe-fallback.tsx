"use client";

/**
 * 静态 3D 感兜底：当浏览器不支持 WebGL 或用户开启「减弱动效」时渲染。
 * 用 SVG 绘制经纬线框球 + 倾斜轨道 + 粒子点阵，颜色随主题（暗=白 / 亮=黑），
 * 非减弱动效时缓慢自转——保证任何环境首屏都有「3D 感」，而非空白。
 */
export default function GlobeFallback() {
  const dots: [number, number][] = [
    [120, 110], [230, 95], [95, 200], [268, 165], [150, 255], [240, 240],
    [180, 70], [205, 285], [75, 150], [300, 215], [140, 300], [255, 120],
  ];

  return (
    <div className="home-globe-svg" aria-hidden="true">
      <svg viewBox="0 0 360 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g className="globe-fallback-spin">
          {/* 球轮廓 */}
          <circle cx="180" cy="180" r="120" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
          {/* 经线 */}
          <ellipse cx="180" cy="180" rx="40" ry="120" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
          <ellipse cx="180" cy="180" rx="80" ry="120" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
          <ellipse cx="180" cy="180" rx="120" ry="120" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1" />
          {/* 纬线 */}
          <ellipse cx="180" cy="180" rx="120" ry="40" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
          <ellipse cx="180" cy="180" rx="120" ry="80" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
          <line x1="60" y1="180" x2="300" y2="180" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
          {/* 粒子点阵 */}
          {dots.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i % 3 === 0 ? 2.4 : 1.6}
              fill="currentColor"
              fillOpacity={0.3 - (i % 3) * 0.07}
            />
          ))}
        </g>
        {/* 倾斜轨道环（不随球体自转） */}
        <ellipse
          cx="180"
          cy="180"
          rx="150"
          ry="52"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="1"
          transform="rotate(-24 180 180)"
        />
      </svg>
    </div>
  );
}
