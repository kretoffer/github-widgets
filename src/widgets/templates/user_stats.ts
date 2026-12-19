import { escapeXml, colors, fonts, Metric } from "../shared";
export default function user_stats({
  animation_duration,
  column_groups,
  user_handle,
  user_name,
}: {
  animation_duration: number;
  column_groups: Metric[][];
  user_handle: string;
  user_name: string;
}) {
  let index = 0;
  return `<style>
	.user-header {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		padding: 4px 0 10px 0;
	}

	.user-name {
		font-size: ${fonts.large}px;
		font-weight: 600;
		color: ${colors.header};
	}

	.user-handle {
		font-size: ${fonts.medium}px;
		font-weight: 400;
		color: ${colors.secondary};
	}

	.columns {
		display: flex;
		justify-content: space-between;
		gap: 18px;
	}

	.column {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.metric {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 5px 8px;
		border: 2px solid ${colors.border};
		border-radius: 12px;
		background-color: ${colors.surface};
		min-width: 0;
	}

	.metric-icon {
		width: 16px;
		height: 16px;
		flex-shrink: 0;
	}

	.metric-label {
		font-size: ${fonts.small}px;
		font-weight: 400;
		color: ${colors.secondary};
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		flex: 1;
	}

	.metric-value {
		font-size: ${fonts.medium}px;
		font-weight: 600;
		color: ${colors.text};
		padding-left: 8px;
		white-space: nowrap;
		flex-shrink: 0;
	}
</style>

${
  animation_duration > 0
    ? `
<style>
	@keyframes header-appear {
		from {
			opacity: 0;
			transform: translateY(-8px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes metric-appear {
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

<div class="user-header" ${animation_duration > 0 ? `style="animation: header-appear ${escapeXml(animation_duration)}s ease both;"` : ""}>
	<div class="user-name">${escapeXml(user_name)}</div>
	<div class="user-handle">${escapeXml(user_handle)}</div>
</div>


<div class="columns">
	${column_groups
    .map(
      (column) => `
	<div class="column">
		${column
      .map(
        (metric) => `
		<div class="metric" ${animation_duration > 0 ? `style="animation: metric-appear ${escapeXml(animation_duration)}s ease both; animation-delay: ${index++ * animation_duration}s;"` : ""}>
			${
        metric.icon
          ? `
			<svg class="metric-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
				<path fill="${colors.secondary}" d="${escapeXml(metric.icon)}"/>
			</svg>
			`
          : ""
      }
			<span class="metric-label">${escapeXml(metric.label)}</span>
			<span class="metric-value">${escapeXml(metric.value)}</span>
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
