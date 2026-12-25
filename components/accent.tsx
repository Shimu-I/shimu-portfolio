// "**words**" in a heading are drawn in the accent colour.
export const accent = (text: string) =>
  text.split("**").map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
