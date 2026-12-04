import "./plot-output.css";

/** A chart saved by the programme above it, shown at reading width without a frame. */
export default function PlotOutput({ example, alt, children }) {
  const src = "/learn-assets/plots/" + example.artifact;
  return <figure className="lesson-plot">
    <img src={src} alt={alt} loading="lazy" />
    {children && <figcaption>{children}</figcaption>}
  </figure>;
}
