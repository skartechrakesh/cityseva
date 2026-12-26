const modules = import.meta.glob("../../assets/icons/upen/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

export default function UpenIcon({ name, size = 18, className = "", style = {} }) {
  const raw = modules[`../../assets/icons/upen/${name}.svg`];
  if (!raw) return null;

  const sized = raw
    .replace(/\swidth="[^"]*"/i, "")
    .replace(/\sheight="[^"]*"/i, "")
    .replace("<svg", `<svg width="${size}" height="${size}" aria-hidden="true"`);

  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        flexShrink: 0,
        color: "currentColor",
        ...style,
      }}
      dangerouslySetInnerHTML={{ __html: sized }}
    />
  );
}