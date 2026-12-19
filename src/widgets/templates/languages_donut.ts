import { escapeXml, colors, fonts, Language } from "../shared";
export default function languages_donut({
  animation_duration,
  donut_center,
  pie_center,
  pie_size,
  show_percent,
  slices,
}: {
  animation_duration: number;
  donut_center: string;
  pie_center: number;
  pie_size: number;
  show_percent: boolean;
  slices: Language[];
}) {
  let index = 0;
  return `<style>
	.chart-layout {
		display: flex;
		align-items: center;
		gap: 16px;
		padding-top: 8px;
	}

	.pie-svg {
		width: ${escapeXml(pie_size)}px;
		height: ${escapeXml(pie_size)}px;
		flex-shrink: 0;
	}

	.pie-slices {
		width: 100%;
		height: 100%;
	}

	.donut-center {
		font-size: ${fonts.big}px;
		font-weight: 600;
		fill: ${colors.text};
		text-anchor: middle;
		dominant-baseline: central;
	}

	.legend {
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-width: 0;
		flex: 1;
	}

	.legend-row {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: ${fonts.small}px;
		min-width: 0;
	}

	.legend-dot {
		width: 12px;
		height: 12px;
		border-radius: 4px;
		flex-shrink: 0;
		border: 2px solid ${colors.border};
	}

	.legend-name {
		color: ${colors.text};
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.legend-percent {
		margin-left: auto;
		color: ${colors.secondary};
		font-weight: 600;
		white-space: nowrap;
		padding-left: 8px;
	}
</style>

${
  animation_duration > 0
    ? `
<style>
	@keyframes slice-appear {
		from {
			opacity: 0;
			transform: scale(0.7);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}
</style>
`
    : ""
}



<div class="chart-layout">
	<svg class="pie-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${escapeXml(pie_size)} ${escapeXml(pie_size)}">
		<g ${animation_duration > 0 ? `style="animation: slice-appear ${escapeXml(animation_duration)}s ease both;"` : ""}>
			${slices
        .map(
          (slice) => `
			<path d="${escapeXml(slice.d)}" fill="${escapeXml(slice.color)}" stroke="${colors.border}" stroke-width="1"></path>
			`,
        )
        .join("")}
			${
        donut_center
          ? `
			<text class="donut-center" x="${escapeXml(pie_center)}" y="${escapeXml(pie_center)}">${escapeXml(donut_center)}</text>
			`
          : ""
      }
		</g>
	</svg>
	<div class="legend">
		${slices
      .map(
        (slice) => `
		<div class="legend-row" ${animation_duration > 0 ? `style="animation: slice-appear ${escapeXml(animation_duration)}s ease both; animation-delay: ${index++ * animation_duration}s;"` : ""}>
			<span class="legend-dot" style="background-color: ${escapeXml(slice.color)};"></span>
			<span class="legend-name">${escapeXml(slice.name)}</span>
			${
        show_percent
          ? `
			<span class="legend-percent">${escapeXml(slice.share)}%</span>
			`
          : ""
      }
		</div>

		`,
      )
      .join("")}
	</div>
</div>`;
}
