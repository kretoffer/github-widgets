import { escapeXml, colors, fonts, Language } from "../shared";
export default function languages_compact({
  animation_duration,
  column_groups,
  show_percent,
}: {
  animation_duration: number;
  column_groups: Language[][];
  show_percent: boolean;
}) {
  let index = 0;
  return `<style>
	.compact-columns {
		display: flex;
		justify-content: space-between;
		gap: 18px;
		padding-top: 8px;
	}

	.compact-column {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.compact-row {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: ${fonts.small}px;
		min-width: 0;
	}

	.compact-dot {
		width: 12px;
		height: 12px;
		border-radius: 4px;
		flex-shrink: 0;
		border: 2px solid ${colors.border};
	}

	.compact-name {
		color: ${colors.text};
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		flex: 1;
	}

	.compact-percent {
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
	@keyframes compact-appear {
		from {
			opacity: 0;
			transform: translateX(12px);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}
</style>
`
    : ""
}


<div class="compact-columns">
	${column_groups
    .map(
      (column) => `
	<div class="compact-column">
		${column
      .map(
        (item) => `
		<div class="compact-row" ${animation_duration > 0 ? `style="animation: compact-appear ${escapeXml(animation_duration)}s ease both; animation-delay: ${index++ * animation_duration}s;"` : ""}>
			<span class="compact-dot" style="background-color: ${escapeXml(item.color)};"></span>
			<span class="compact-name">${escapeXml(item.name)}</span>
			${
        show_percent
          ? `
			<span class="compact-percent">${escapeXml(item.share)}%</span>
			`
          : ""
      }
		</div>

		`,
      )
      .join("")}
	</div>
	`,
    )
    .join("")}
</div>`;
}
