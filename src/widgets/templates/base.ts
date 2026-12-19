import { escapeXml, colors, fonts } from "../shared";
export default function base({
  content_width,
  header_text,
  subtitle,
  theme,
  height,
  widget_content,
  width,
}: {
  content_width: number;
  header_text: string;
  subtitle: string;
  theme: string;
  height: number;
  widget_content: string;
  width: number;
}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${escapeXml(width)}" height="${escapeXml(height)}" viewBox="0 0 ${escapeXml(width)} ${escapeXml(height)}">
	<foreignObject width="100%" height="100%">
		<div xmlns="http://www.w3.org/1999/xhtml">
			<style>
				* {
					margin: 0;
					padding: 0;
					box-sizing: border-box;
				}

        .widget {
          ${theme !== "default" ? "--widget-primary:#0969da;--widget-secondary:#57606a;--widget-background:#ffffff;--widget-surface:#f6f8fa;--widget-text:#1f2328;--widget-border:#d0d7de;--widget-success:#1a7f37;--widget-warning:#8250df;--widget-header:#1f2328;--widget-widget-border:#d0d7de;" : ""}
					font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
					width: ${escapeXml(content_width)}px;
					background-color: ${colors.background};
					border: 2px solid ${colors.widget_border};
					padding: 0px 10px 10px 10px;
					border-radius: 20px;
					color: ${colors.text};
				}

				.widget-header {
					color: ${colors.header};
					font-size: ${fonts.large}px;
					font-weight: 600;
					display: flex;
					justify-content: center;
					align-items: center;
					padding: 8px;
				}
        ${theme === "auto" ? "@media (prefers-color-scheme: dark) { .widget { --widget-primary:#4493f8;--widget-secondary:#a1a1a1;--widget-background:#0d1117;--widget-surface:#161b22;--widget-text:#e6edf3;--widget-border:#30363d;--widget-success:#3fb950;--widget-warning:#a371f7;--widget-header:#f0f0f0;--widget-widget-border:#0000; } }" : ""}
        .widget-subtitle { text-align:center; color:${colors.secondary}; font-size:${fonts.small}px; margin: 0 0 8px; overflow-wrap:anywhere; }
			</style>
			<div class="widget">
				${
          header_text
            ? `
				<div class="widget-header">
					${escapeXml(header_text)}
				</div>
				`
            : ""
        }
        ${subtitle ? `<div class="widget-subtitle">${escapeXml(subtitle)}</div>` : ""}
				${widget_content}
			</div>
		</div>
	</foreignObject>
</svg>`;
}
