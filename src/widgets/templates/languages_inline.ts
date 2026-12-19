import { escapeXml, colors, fonts, Language } from "../shared";
export default function languages_inline({
  animation_duration,
  chips,
  segments,
  show_percent,
}: {
  animation_duration: number;
  chips: Language[];
  segments: Language[];
  show_percent: boolean;
}) {
  let index = 0;
  return `<style>
	.inline-block {
		display: flex;
		flex-direction: column;
		gap: 14px;
		padding: 14px;
		background: ${colors.surface};
		border: 1px solid ${colors.border};
		border-radius: 12px;
	}

	.lang-bar {
		display: flex;
		width: 100%;
		height: 12px;
		border-radius: 8px;
		overflow: hidden;
		border: 1px solid ${colors.border};
	}

	.lang-bar-seg {
		height: 100%;
		flex-shrink: 0;
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		column-gap: 16px;
		row-gap: 6px;
		align-items: center;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: ${fonts.small}px;
		color: ${colors.secondary};
		white-space: nowrap;
	}

	.chip-dot {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.chip-name {
		color: ${colors.text};
		font-weight: 500;
	}

	.chip-percent {
		font-weight: 600;
		color: ${colors.secondary};
	}
</style>

${
  animation_duration > 0
    ? `
<style>
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(32px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
</style>
`
    : ""
}


<div class="inline-block">
	<div class="lang-bar" ${animation_duration > 0 ? `style="animation: rise ${escapeXml(animation_duration)}s ease both;"` : ""}>
		${segments
      .map(
        (segment) => `
		<div class="lang-bar-seg" style="width: ${escapeXml(segment.width)}%; background-color: ${escapeXml(segment.color)};"></div>
		`,
      )
      .join("")}
	</div>
	<div class="chips">
		${chips
      .map(
        (chip) => `
		<span class="chip" ${animation_duration > 0 ? `style="animation: rise ${escapeXml(animation_duration)}s ease both; animation-delay: ${index++ * animation_duration}s;"` : ""}>
			<span class="chip-dot" style="background-color: ${escapeXml(chip.color)};"></span>
			<span class="chip-name">${escapeXml(chip.name)}</span>
			${
        show_percent
          ? `
			<span class="chip-percent">${escapeXml(chip.share)}%</span>
			`
          : ""
      }
		</span>

		`,
      )
      .join("")}
	</div>
</div>`;
}
