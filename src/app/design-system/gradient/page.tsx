import DocPage from "@/components/design-system/DocPage";
import TokenSection from "@/components/design-system/TokenSection";
import { gradients } from "@/components/design-system/tokens";

const code = "rounded-r1 bg-bg-neutral-weak px-x1 text-t3";

export default function GradientPage() {
  const all = gradients();

  return (
    <DocPage name="gradient">
      <TokenSection
        id="stops"
        title="Gradient Stops"
        lead="토큰은 색 지점을 정합니다. 브랜드 그라데이션은 각도(210°)까지 정해져 있고, 나머지는 쓰는 곳에서 방향을 고릅니다. 색 지점은 모두 팔레트를 가리킵니다."
      >
        <ul className="grid grid-cols-2 gap-x6 md:grid-cols-1">
          {all.map((gradient) => (
            <li key={gradient.path} className="min-w-0">
              {/* 흰색·투명 지점이 보이도록 어두운 면 위에 올린다. */}
              <div className="overflow-hidden rounded-r3 border border-stroke-neutral-muted bg-palette-gray-900">
                <div className="h-[96px]" style={{ backgroundImage: `linear-gradient(${gradient.angle ?? 90}deg, ${gradient.stops})` }} />
              </div>
              <p className="mt-x3 text-t4 font-medium">{gradient.path}</p>
              {gradient.description ? <p className="text-t3 text-fg-neutral-muted">{gradient.description}</p> : null}
              <ol className="mt-x2 flex flex-wrap gap-x1 text-t2 text-fg-neutral-muted">
                {gradient.refs.map((ref, index) => (
                  <li key={`${ref}-${index}`} className="rounded-r1 bg-bg-neutral-weak px-x2 py-x1">
                    {ref}
                  </li>
                ))}
              </ol>
              <p className="mt-x2 break-all text-t2 text-fg-neutral-muted">
                {gradient.angle === null ? "" : `${gradient.angle}° · `}
                {gradient.stops}
              </p>
            </li>
          ))}
        </ul>
      </TokenSection>

      <TokenSection id="usage" title="쓰는 법" lead="각도가 정해지지 않은 그라디언트는 세로 방향이 기본이고, 이름 끝에 -x 를 붙이면 가로 방향입니다.">
        <ul className="flex list-disc flex-col gap-x2 pl-x5 text-t4 text-fg-neutral-muted">
          <li>
            Tailwind: <code className={code}>bg-gradient-glow-brand</code>,{" "}
            <code className={code}>bg-gradient-shimmer-neutral-x</code>
          </li>
          <li>
            앱: <code className={code}>tokens.gradient.glowBrand</code>의 colors와 locations를 LinearGradient에 그대로
            넘깁니다. 각도가 있는 highlightBrand는 useAngle과 angle도 함께 넘깁니다.
          </li>
          <li>highlight-brand는 밝은 하늘색에서 시작해 흰 글자가 읽히지 않으므로 글자와 버튼 면에는 쓰지 않습니다.</li>
          <li>글자가 올라가는 면에는 glow-brand를 쓰고 글자는 fg.neutral로만 씁니다. 시작 쪽 하늘색에서는 보조 글자와 파란 글자가 잘 읽히지 않습니다.</li>
        </ul>
      </TokenSection>
    </DocPage>
  );
}
