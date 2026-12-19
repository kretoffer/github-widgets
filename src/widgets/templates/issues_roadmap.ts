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
		padding: 14px 16px;
		margin: 0 0 10px;
		border-radius: 12px;
		border: 1px solid ${colors.border};
		background: ${colors.surface};
	}

	.issue-header {
		display: flex;
		align-items: flex-start;
		gap: 10px;
	}

	.status-icon {
		flex-shrink: 0;
		width: 18px;
		height: 18px;
		margin-top: 2px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.status-open { color: ${colors.success}; }
	.status-closed { color: ${colors.warning}; }

	.issue-content { min-width: 0; flex: 1; }

	.issue-title {
		font-size: ${fonts.big}px;
		font-weight: 600;
		color: ${colors.text};
		line-height: 1.4;
		overflow-wrap: anywhere;
	}

	.issue-number {
		display: block;
		font-size: ${fonts.small}px;
		color: ${colors.secondary};
		margin-top: 4px;
	}

	.labels {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 10px;
	}

	.label {
		padding: 3px 8px;
		border-radius: 20px;
		font-size: ${fonts.tiny}px;
		line-height: 16px;
		font-weight: 600;
		max-width: 100%;
		overflow-wrap: anywhere;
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
			<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 16 16" fill="currentColor"><path d="${issue.state === "open" ? "M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm0 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM8 4a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 4Zm0 7.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" : "M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm3.53 5.78-4 4a.75.75 0 0 1-1.06 0l-2-2a.75.75 0 0 1 1.06-1.06L7 8.19l3.47-3.47a.75.75 0 0 1 1.06 1.06Z"}"/></svg>
		</div>
		<div class="issue-content">
			<div class="issue-title">${escapeXml(issue.title)}</div>
			<span class="issue-number">#${escapeXml(issue.number)} · ${issue.state === "open" ? "Open" : "Closed"}</span>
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
					style="color: ${escapeXml(label.color)}; border: 1px solid ${escapeXml(label.color)}; background-color: ${escapeXml(label.color)}40;">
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
