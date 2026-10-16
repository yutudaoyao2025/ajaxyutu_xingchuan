/**
 * 星川 · 知识星系 —— GLSL 着色器（设计文档 §5.3）
 *
 * 约定：
 * - 不使用 three 内置 color attribute / vertexColors，全部走自定义 attribute，
 *   避免与 ShaderMaterial 预处理宏纠缠。
 * - 顶点 GLSL 严格按 §5.3 书写；相对 §5.3 片段仅做两处「完成度」补充
 *   （均已在实现报告中说明）：
 *   1) else 分支按 §5.2 属性表补全 aArm=5(远星)/aArm=6(核) 取色，
 *      否则 §5.3 的 :uDustColor 会把金色星系核染成星尘色；
 *   2) 新增 uFlow / uTwinkle 两个 uniform，分别服务 §5.6 自适应降级
 *      (uFlow×0.3) 与 §7 ambient 静默模式(alpha ±20% 微扰)，
 *      默认值为 1 时与 §5.3 原始公式完全一致。
 */

/** Points 顶点着色器（§5.3） */
export const galaxyPointsVertexShader = /* glsl */ `
attribute float aArm, aT, aPhase, aSpeed, aSize, aAlpha;
uniform float uTime, uSpin, uScale;
uniform float uFlow;
uniform float uTwinkle;
uniform vec2 uDepthFade; // 深度衰减起止(hero 9->17;ambient 12->30,让全屏场更远也可见)
uniform vec3 uArmColors[4], uArmColorsB[4], uCoreColor, uDustColor, uFarColor;
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float dist = max(0.1, -mv.z);

  // 1) 颜色:核端 -> 臂端 渐变(臂内);星尘/远星/核 取各自 uniform
  int arm = int(aArm + 0.5);
  vec3 layerBase = uDustColor;
  if (arm == 5) layerBase = uFarColor;
  if (arm == 6) layerBase = uCoreColor;
  vec3 cA = (arm < 4) ? mix(uCoreColor, uArmColors[arm], smoothstep(0.08, 0.85, aT)) : layerBase;
  vec3 cB = (arm < 4) ? mix(uCoreColor, uArmColorsB[arm], smoothstep(0.08, 0.85, aT)) : layerBase;

  // 2) 色彩流动:随时间 + 旋转角度 双驱动(周期约 140s)
  float flow = 0.5 + 0.5 * sin(uTime * 0.045 + uSpin * 0.35 + aPhase * 0.6);
  vColor = mix(cA, cB, flow * 0.65 * uFlow);

  // 3) 闪烁(uTwinkle=1 时即 §5.3 原式;ambient 调低幅度)
  float tw = mix(1.0, 0.55 + 0.45 * sin(uTime * aSpeed + aPhase), uTwinkle);

  // 4) 尺寸(uScale = drawingBufferHeight*0.5 -> device px)
  gl_PointSize = clamp(aSize * uScale / dist, 0.5, 12.0);
  gl_PointSize *= 0.78 + 0.4 * tw;

  // 5) 透明度:闪烁 x 深度衰减(uDepthFade 起止,替代 Fog)
  float depthFade = 1.0 - smoothstep(uDepthFade.x, uDepthFade.y, dist);
  vAlpha = aAlpha * (0.55 + 0.45 * tw) * depthFade;
  gl_Position = projectionMatrix * mv;
}
`;

/** Points 片元着色器（§5.3，软圆点，无贴图） */
export const galaxyPointsFragmentShader = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
uniform float uOpacity;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float mask = smoothstep(0.5, 0.12, d);
  float core = smoothstep(0.30, 0.0, d);
  float a = vAlpha * mask * uOpacity;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor * (0.85 + 0.3 * core), a);
}
`;

/**
 * 近邻连线 LineSegments 着色器（§2.3：同旋臂内最近邻，alpha 沿线衰减 + 微脉冲）。
 * 颜色复用 Points 的 uArmColors / uCoreColor uniform，切主题零重建。
 */
export const galaxyLinkVertexShader = /* glsl */ `
attribute float aArm, aT, aLineT;
uniform float uTime;
uniform vec3 uArmColors[4];
uniform vec3 uCoreColor;
varying vec3 vColor;
varying float vAlpha;
void main() {
  int arm = int(aArm + 0.5);
  vec3 c = uCoreColor;
  if (arm == 0) c = uArmColors[0];
  if (arm == 1) c = uArmColors[1];
  if (arm == 2) c = uArmColors[2];
  if (arm == 3) c = uArmColors[3];
  vColor = mix(uCoreColor, c, smoothstep(0.08, 0.85, aT));
  // alpha 沿线衰减(起点 -> 终点 淡出) + 微脉冲(<= 0.14)
  float pulse = 0.72 + 0.28 * sin(uTime * 0.8 + aArm * 1.7);
  vAlpha = (1.0 - aLineT * 0.8) * pulse;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const galaxyLinkFragmentShader = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
uniform float uAlpha;
void main() {
  float a = vAlpha * uAlpha;
  if (a < 0.008) discard;
  gl_FragColor = vec4(vColor, a);
}
`;
