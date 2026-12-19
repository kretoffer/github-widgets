import { escapeXml, colors, fonts } from "../shared";
export default function base({
  content_width,
  header_text,
  height,
  widget_content,
  width,
}: {
  content_width: number;
  header_text: string;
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
				${widget_content}
			</div>
		</div>
	</foreignObject>
</svg>`;
}
