import ColorSwatch from "@/components/design-system/ColorSwatch";
import DocPage from "@/components/design-system/DocPage";
import TokenSection from "@/components/design-system/TokenSection";
import { list } from "@/components/design-system/tokens";

const grid = "grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x4";

const BUTTON_STATES = [
  { name: "brand-solid", label: "기본" },
  { name: "brand-solid-hover", label: "마우스 올림" },
  { name: "brand-solid-pressed", label: "누르는 중" },
];

export default function ColorPage() {
  const fg = list("color.fg");
  const bg = list("color.bg");
  const stroke = list("color.stroke");
  const palette = list("color.palette");
  const brandSolid = bg.find((token) => token.name === "brand-solid")?.value;
  const logo = fg.find((token) => token.name === "logo")?.value;
  // 팔레트 이름의 마지막 단계 숫자를 뗀 앞부분으로 묶는다. 색이 늘어나면 자동으로 따라온다.
  const groups = Array.from(new Set(palette.map((token) => token.name.split("-")[0])));

  return (
    <DocPage name="color">
      <TokenSection
        id="brand"
        title="Brand"
        lead="로고와 버튼은 같은 파랑을 씁니다. 버튼은 누를 때 색이 더 어두워집니다."
      >
        <div className="grid grid-cols-2 gap-x4 md:grid-cols-1">
          <figure className="rounded-r4 border border-stroke-neutral-weak p-x6">
            <div className="flex h-[96px] items-center justify-center">
              {/* 로고 파일의 모양만 쓰고 색은 토큰에서 가져온다. */}
              <span
                role="img"
                aria-label="워시펀 로고"
                className="block h-[72px] w-[128px]"
                style={{
                  backgroundColor: logo,
                  WebkitMask: "url(/images/v2/svg/logo1.svg) center / contain no-repeat",
                  mask: "url(/images/v2/svg/logo1.svg) center / contain no-repeat",
                }}
              />
            </div>
            <figcaption className="mt-x4 text-t3 text-fg-neutral-muted">
              <b className="text-fg-neutral">fg.logo</b> {logo} · 로고
            </figcaption>
          </figure>
          <figure className="rounded-r4 border border-stroke-neutral-weak p-x6">
            <div className="flex h-[96px] items-center justify-center">
              <ul className="flex flex-wrap justify-center gap-x3">
                {BUTTON_STATES.map((state) => (
                  <li key={state.name} className="text-center">
                    <span
                      className="block rounded-r3 px-x5 py-x3 text-t5 font-bold text-fg-on-brand-solid"
                      style={{ backgroundColor: bg.find((token) => token.name === state.name)?.value }}
                    >
                      충전하기
                    </span>
                    <span className="mt-x2 block text-t2 text-fg-neutral-muted">
                      {state.label} {bg.find((token) => token.name === state.name)?.value}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <figcaption className="mt-x4 text-t3 text-fg-neutral-muted">
              <b className="text-fg-neutral">bg.brand-solid</b> {brandSolid} · 버튼, 강조 글자, 선택 테두리
            </figcaption>
          </figure>
        </div>
      </TokenSection>

      <TokenSection
        id="roles"
        title="Roles"
        lead="어디에 쓰는지를 이름에 담은 색입니다. 제품 코드는 이 색만 씁니다."
      >
        <h3 className="text-t5 font-bold">fg — 글자·아이콘</h3>
        <ul className={`mt-x3 ${grid}`}>
          {fg.map((token) => (
            <li key={token.path} className="min-w-0">
              <ColorSwatch token={token} variant="text" on={token.name.startsWith("on-") ? brandSolid : undefined} />
            </li>
          ))}
        </ul>
        <h3 className="mt-x8 text-t5 font-bold">bg — 배경·면</h3>
        <ul className={`mt-x3 ${grid}`}>
          {bg.map((token) => (
            <li key={token.path} className="min-w-0">
              <ColorSwatch token={token} variant="fill" />
            </li>
          ))}
        </ul>
        <h3 className="mt-x8 text-t5 font-bold">stroke — 선</h3>
        <ul className={`mt-x3 ${grid}`}>
          {stroke.map((token) => (
            <li key={token.path} className="min-w-0">
              <ColorSwatch token={token} variant="line" />
            </li>
          ))}
        </ul>
      </TokenSection>

      <TokenSection
        id="palette"
        title="Palette"
        lead="역할 색이 가리키는 값의 목록입니다. 숫자가 클수록 어둡습니다. 역할로 표현하기 어려운 예외에만 직접 씁니다."
      >
        <div className="flex flex-col gap-x6">
          {groups.map((group) => (
            <ul key={group} className={grid}>
              {palette
                .filter((token) => token.name.split("-")[0] === group)
                .map((token) => (
                  <li key={token.path} className="min-w-0">
                    <ColorSwatch token={token} variant="fill" />
                  </li>
                ))}
            </ul>
          ))}
        </div>
      </TokenSection>
    </DocPage>
  );
}
