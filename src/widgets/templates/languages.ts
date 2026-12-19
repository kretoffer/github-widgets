import { escapeXml, colors, fonts, Language } from "../shared";
export default function languages({
  animation_duration,
  languages,
  show_percent,
}: {
  animation_duration: number;
  languages: Language[];
  show_percent: boolean;
}) {
  let index = 0;
  return `<style>
	.lang-list {
		display: flex;
		flex-direction: column;
		gap: 14px;
		padding: 14px;
		background: ${colors.surface};
		border: 1px solid ${colors.border};
		border-radius: 12px;
	}

	.lang-row {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: ${fonts.small}px;
	}

	.lang-dot {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.lang-name {
		color: ${colors.text};
		font-weight: 500;
		min-width: 70px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.lang-bar {
		flex: 1;
		height: 8px;
		border-radius: 4px;
		background-color: ${colors.surface};
		border: 1px solid ${colors.border};
		overflow: hidden;
	}

	.lang-bar-fill {
		height: 100%;
		border-radius: 4px;
		background-color: ${colors.primary};
	}

	.lang-percent {
		color: ${colors.secondary};
		font-weight: 600;
		min-width: 48px;
		text-align: right;
		white-space: nowrap;
	}
</style>

${
  animation_duration > 0
    ? `
<style>
	@keyframes lang-appear {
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


<div class="lang-list">
	${languages
    .map(
      (lang) => `
	<div class="lang-row" ${animation_duration > 0 ? `style="animation: lang-appear ${escapeXml(animation_duration)}s ease both; animation-delay: ${index++ * animation_duration}s;"` : ""}>
		<span class="lang-dot" style="background-color: ${escapeXml(lang.color)};"></span>
		<span class="lang-name">${escapeXml(lang.name)}</span>
		<div class="lang-bar">
			<div class="lang-bar-fill" style="width: ${escapeXml(lang.share)}%; background-color: ${escapeXml(lang.color)};"></div>
		</div>
		${
      show_percent
        ? `
		<span class="lang-percent">${escapeXml(lang.share)}%</span>
		`
        : ""
    }
	</div>

	`,
    )
    .join("")}
</div>`;
}
