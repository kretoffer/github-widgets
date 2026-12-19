import { escapeXml, colors, fonts, Issue } from "../shared";
export default function issues_roadmap({
  animation_duration,
  issues,
}: {
  animation_duration: number;
  issues: Issue[];
}) {
  return `<style>
	.issue {
		padding: 5px 8px;
		margin: 4px;
		border-radius: 14px;
		border: 2.5px solid ${colors.border};
	}

	.issue-header {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 8px;
	}

	.status-icon {
		height: 16px;
		border-radius: 10px;
		padding: 5px 6px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: ${fonts.small}px;
		flex-shrink: 0;
	}

	.status-open {
		background-color: ${colors.success};
		color: ${colors.text};
	}

	.status-closed {
		background-color: ${colors.warning};
		color: ${colors.text};
	}

	.issue-number {
		font-size: ${fonts.medium}px;
		font-weight: 600;
		color: ${colors.primary};
	}

	.issue-title {
		font-size: ${fonts.big}px;
		color: ${colors.secondary};
		line-height: 1.4;
	}

	.labels {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}

	.label {
		padding: 4px 12px;
		border-radius: 12px;
		font-size: ${fonts.tiny}px;
		font-weight: 600;
		white-space: nowrap;
	}
</style>
${
  animation_duration > 0
    ? `
<style>
	@keyframes issue-appear {
		from {
			opacity: 0;
			transform: translateY(10px);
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
${issues
  .map(
    (issue, index) => `
<div class="issue" ${animation_duration > 0 ? `style="animation: issue-appear ${escapeXml(animation_duration)}s ease both; animation-delay: ${index * animation_duration}s;"` : ""}>
	<div class="issue-header">
		<div class="status-icon ${issue.state === "open" ? `status-open` : `status-closed`}">
			${issue.state === "open" ? `open` : `close`}
		</div>
		<span class="issue-number">#${escapeXml(issue.number)}</span>
		<div class="issue-title">
			${escapeXml(issue.title)}
		</div>
	</div>

	${
    issue.labels.length
      ? `
	<div class="labels">
		${issue.labels
      .map(
        (label) => `
		<span class="label"
					style="color: ${escapeXml(label.color)}; border: 2px solid ${escapeXml(label.color)}; background-color: ${escapeXml(label.color)}40;">
			${escapeXml(label.name)}
		</span>
		`,
      )
      .join("")}
	</div>
	`
      : ""
  }
</div>
`,
  )
  .join("")}`;
}
