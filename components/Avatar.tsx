/* eslint-disable @next/next/no-img-element */
export default function Avatar({
  name,
  url,
  size = 44,
}: {
  name: string;
  url?: string | null;
  size?: number;
}) {
  const initials = name.split(" ").slice(0, 2).map((w) => w[0]).join("");
  if (url)
    return (
      <img
        src={url}
        alt={name}
        className="flex-none rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  return (
    <span
      className="flex flex-none items-center justify-center rounded-full bg-green-700 font-bold text-white"
      style={{ width: size, height: size }}
    >
      {initials}
    </span>
  );
}