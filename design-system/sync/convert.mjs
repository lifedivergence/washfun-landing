// 워시펀 디자인 토큰(tokens.json)을 제품별 형식으로 바꾼다.
// 이 폴더(sync/)는 다른 제품 저장소로 통째로 복사해 쓰므로 폴더 밖의 파일을 import 하지 않는다.

const ENVIRONMENTS = ["web", "app", "kiosk"];
const REF = /^\{([^}]+)\}$/;

const isLeaf = (node) => node !== null && typeof node === "object" && "$value" in node;

function resolve(tree, value, at) {
  // 그라디언트는 색 지점의 목록이다. 지점마다 색 참조를 푼다.
  if (Array.isArray(value)) return value.map((stop) => ({ ...stop, color: resolve(tree, stop.color, at) }));
  const seen = new Set();
  let current = value;
  while (typeof current === "string" && REF.test(current)) {
    const target = current.match(REF)[1];
    const leaf = target.split(".").reduce((node, key) => (node && typeof node === "object" ? node[key] : undefined), tree);
    if (!isLeaf(leaf) || seen.has(target)) throw new Error(`Unresolved token reference: ${value} at ${at}`);
    seen.add(target);
    current = leaf.$value;
  }
  // 괄호가 남아 있으면 참조를 쓰려다 깨진 것이다. 색 값으로 새어 나가지 않게 막는다.
  if (typeof current === "string" && /[{}]/.test(current)) {
    throw new Error(`Unresolved token reference: ${value} at ${at}`);
  }
  return current;
}

// 그룹 하나를 { 이름: 값 } 으로 편다. 하위 그룹은 그대로 중첩해 둔다.
function group(tree, path, mapKey = (k) => k, mapValue = (v) => v) {
  const node = path.split(".").reduce((n, key) => n?.[key], tree);
  if (!node || typeof node !== "object") throw new Error(`Missing token group: ${path}`);
  const out = {};
  for (const [key, child] of Object.entries(node)) {
    const at = `${path}.${key}`;
    out[mapKey(key)] = isLeaf(child) ? mapValue(resolve(tree, child.$value, at)) : group(tree, at, mapKey, mapValue);
  }
  return out;
}

function assertEnv(env) {
  if (!ENVIRONMENTS.includes(env)) throw new Error(`Unknown env: ${env}`);
}

const percent = (position) => `${Math.round(position * 10000) / 100}%`;
const stopList = (stops) => stops.map((stop) => `${stop.color} ${percent(stop.position)}`).join(", ");

const header = (tree) => `// Generated from washfun design tokens v${tree.version}. Do not edit. Run sync-tokens to update.\n`;

export function toTailwindPreset(tree, env) {
  assertEnv(env);
  const sizes = group(tree, `env.${env}.font-size`);
  const leading = group(tree, `env.${env}.line-height`);
  const fontSize = {};
  for (const [name, size] of Object.entries(sizes)) {
    if (leading[name] === undefined) throw new Error(`Missing token: env.${env}.line-height.${name}`);
    fontSize[name] = [size, { lineHeight: String(leading[name]) }];
  }

  // 각도($angle)가 정해진 그라디언트는 그 각도로만 낸다. 없으면 쓰는 쪽이 고르도록 세로(기본)와 가로(-x) 두 가지를 낸다.
  const backgroundImage = {};
  for (const [name, stops] of Object.entries(group(tree, "gradient"))) {
    const angle = tree.gradient[name].$angle;
    backgroundImage[`gradient-${name}`] = `linear-gradient(${angle ?? 180}deg, ${stopList(stops)})`;
    if (angle === undefined) backgroundImage[`gradient-${name}-x`] = `linear-gradient(90deg, ${stopList(stops)})`;
  }

  const iconSize = Object.fromEntries(
    Object.entries(group(tree, `env.${env}.icon-size`)).map(([name, size]) => [`icon-${name}`, size]),
  );
  const touch = group(tree, `env.${env}.touch-target`).min;
  const layout = group(tree, `env.${env}.layout`);
  const container = group(tree, "container");

  const extend = {
    colors: {
      palette: group(tree, "color.palette"),
      fg: group(tree, "color.fg"),
      bg: group(tree, "color.bg"),
      stroke: group(tree, "color.stroke"),
    },
    // 화면 좌우 여백은 px-gutter, 넓은 화면에서는 px-gutter-wide.
    spacing: {
      ...Object.fromEntries(Object.entries(group(tree, "dimension")).filter(([, v]) => typeof v === "string")),
      gutter: layout.gutter,
      "gutter-wide": layout["gutter-wide"],
      "column-gap": layout["column-gap"],
    },
    fontSize,
    borderRadius: group(tree, `env.${env}.radius`),
    boxShadow: group(tree, "shadow"),
    backgroundImage,
    // 아이콘은 size-icon-md, 누르는 영역은 min-h-touch min-w-touch 로 쓴다.
    size: { ...iconSize, touch },
    minHeight: { touch },
    minWidth: { touch },
    // 본문 최대 너비는 max-w-container, 겹치는 순서는 z-overlay 처럼 쓴다.
    // 화면 너비 경계(breakpoint)는 제품마다 screens 를 이미 정해 두었으므로 여기서 덮어쓰지 않는다.
    maxWidth: { container: container.default, "container-narrow": container.narrow, "container-wide": container.wide },
    zIndex: group(tree, "z-index", (key) => key, String),
    // 움직임은 duration-d3 ease-enter 처럼 쓴다.
    transitionDuration: group(tree, "motion.duration"),
    transitionTimingFunction: group(tree, "motion.easing"),
  };
  return `${header(tree)}module.exports = ${JSON.stringify({ theme: { extend } }, null, 2)};\n`;
}

const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const unitless = (value) => (typeof value === "string" && /^-?\d+(\.\d+)?px$/.test(value) ? Number(value.slice(0, -2)) : value);

const milliseconds = (value) => Number(value.replace(/ms$/, ""));
// "cubic-bezier(0.4, 0, 0.2, 1)" → [0.4, 0, 0.2, 1]. react-native 의 Easing.bezier(...) 에 그대로 편다.
const bezier = (value) => value.replace(/^cubic-bezier\(|\)$/g, "").split(",").map(Number);

function serialize(value, indent) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((item) => JSON.stringify(item)).join(", ")}]`;
  const pad = "  ".repeat(indent + 1);
  const lines = Object.entries(value).map(([key, child]) => `${pad}${key}: ${serialize(child, indent + 1)},`);
  return `{\n${lines.join("\n")}\n${"  ".repeat(indent)}}`;
}

export function toTsObject(tree, env) {
  assertEnv(env);
  const tokens = {
    color: {
      palette: group(tree, "color.palette", camel),
      fg: group(tree, "color.fg", camel),
      bg: group(tree, "color.bg", camel),
      stroke: group(tree, "color.stroke", camel),
    },
    dimension: group(tree, "dimension", camel, unitless),
    fontFamily: group(tree, "font-family", camel),
    fontWeight: group(tree, "font-weight", camel),
    fontSize: group(tree, `env.${env}.font-size`, camel, unitless),
    lineHeight: group(tree, `env.${env}.line-height`, camel),
    radius: group(tree, `env.${env}.radius`, camel, unitless),
    shadow: group(tree, "shadow", camel),
    iconSize: group(tree, `env.${env}.icon-size`, camel, unitless),
    touchTarget: group(tree, `env.${env}.touch-target`, camel, unitless),
    layout: group(tree, `env.${env}.layout`, camel, unitless),
    breakpoint: group(tree, "breakpoint", camel, unitless),
    container: group(tree, "container", camel, unitless),
    zIndex: group(tree, "z-index", camel),
    motion: {
      duration: group(tree, "motion.duration", camel, milliseconds),
      easing: group(tree, "motion.easing", camel, bezier),
    },
    // react-native-linear-gradient 의 colors / locations 에 그대로 넣는 모양. 각도가 정해진 것은 angle 도 낸다(useAngle 과 함께 쓴다).
    gradient: Object.fromEntries(
      Object.entries(group(tree, "gradient")).map(([name, stops]) => [
        camel(name),
        {
          colors: stops.map((stop) => stop.color),
          locations: stops.map((stop) => stop.position),
          ...(tree.gradient[name].$angle === undefined ? {} : { angle: tree.gradient[name].$angle }),
        },
      ]),
    ),
  };
  return `${header(tree)}export const tokens = ${serialize(tokens, 0)} as const;\n`;
}
