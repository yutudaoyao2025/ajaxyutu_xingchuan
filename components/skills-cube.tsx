const cubeFaces = [
  { text: "React", transform: "translateZ(80px)" },
  { text: "Next.js", transform: "rotateY(90deg) translateZ(80px)" },
  { text: "TypeScript", transform: "rotateY(180deg) translateZ(80px)" },
  { text: "Tailwind", transform: "rotateY(-90deg) translateZ(80px)" },
  { text: "Vue 3", transform: "rotateX(90deg) translateZ(80px)" },
  { text: "Node.js", transform: "rotateX(-90deg) translateZ(80px)" },
];

/**
 * CSS 3D 技术栈立方体（纯 CSS，无 WebGL 依赖，零 JS 运行时成本）
 * 自动旋转，悬停暂停
 */
export function SkillsCube() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="cube-scene">
        <div className="cube animate-spin-slow">
          {cubeFaces.map((face) => (
            <div key={face.text} className="cube-face" style={{ transform: face.transform }}>
              {face.text}
            </div>
          ))}
        </div>
      </div>
      <p className="font-mono text-[11px] tracking-wider text-muted">HOVER TO PAUSE · 悬停暂停</p>
    </div>
  );
}
