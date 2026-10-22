import "katex/dist/katex.min.css";
import katex from "katex";
import { colors, fonts } from "../../styles";

export function Math({ children }) {
  const html = katex.renderToString(String(children), {
    displayMode: false,
    throwOnError: false,
  });
  // rem follows the reader's default text size; 0.8125rem is 13px at the default 16px.
  return (
    <span
      className="lesson-inline-math"
      style={{ fontSize: "0.8125rem" }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function MathBlock({ children, caption }) {
  const html = katex.renderToString(String(children), {
    displayMode: true,
    throwOnError: false,
  });
  return (
    <div style={{ margin: "20px 0", textAlign: "center" }}>
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {caption && (
        <div style={{
          fontFamily: fonts.mono,
          fontSize: "0.6875rem", // 11px at the default 16px
          color: colors.textDim,
          marginTop: 8,
        }}>
          {caption}
        </div>
      )}
    </div>
  );
}
