import { escapeXml, colors, fonts, Tile } from "../shared";
export default function tech_stack({
  animation_duration,
  cell,
  elements,
  gap,
  icon_size,
  show_titles,
}: {
  animation_duration: number;
  cell: number;
  elements: Tile[];
  gap: number;
  icon_size: number;
  show_titles: boolean;
}) {
  let index = 0;
  return `<style>
	.skills {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: ${escapeXml(gap)}px;
	}

	.widget-header.section-title {
		flex-basis: 100%;
		min-width: 0;
		font-size: 20px;
		line-height: 26px;
		padding: 2px 8px;
		text-align: center;
	}

	.section-title span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.tile {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 12px 8px;
		border: 2px solid ${colors.border};
		border-radius: 12px;
		background-color: ${colors.surface};
		width: ${escapeXml(cell)}px;
		overflow: hidden;
	}

	.tile-icon {
		width: ${escapeXml(icon_size)}px;
		height: ${escapeXml(icon_size)}px;
	}

	.tile-caption {
		font-size: ${fonts.small}px;
		color: ${colors.secondary};
		text-align: center;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 100%;
	}

	.tile-missing {
		font-size: ${fonts.large}px;
		color: ${colors.secondary};
		line-height: ${escapeXml(icon_size)}px;
	}
</style>

${
  animation_duration > 0
    ? `
<style>
	@keyframes appear {
		from {
			opacity: 0;
			transform: translateY(-8px);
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


<div class="skills">
	${elements
    .map(
      (element) => `
	${
    element.type === "section"
      ? `
	<div class="widget-header section-title" ${animation_duration > 0 ? `style="animation: appear ${escapeXml(animation_duration)}s ease both; animation-delay: ${index++ * animation_duration}s;"` : ""}>
		<span>${escapeXml(element.title)}</span>
	</div>

	`
      : `
	<div class="tile" ${animation_duration > 0 ? `style="animation: appear ${escapeXml(animation_duration)}s ease both; animation-delay: ${index++ * animation_duration}s;"` : ""}>
		${
      element.missing
        ? `
		<div class="tile-missing">?</div>
		`
        : `
		<svg class="tile-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
			<path fill="${escapeXml(element.icon_color)}" d="${escapeXml(element.path)}"/>
		</svg>
		`
    }
		${
      show_titles
        ? `
		<div class="tile-caption">${escapeXml(element.title)}</div>
		`
        : ""
    }
	</div>

	`
  }
	`,
    )
    .join("")}
</div>`;
}
