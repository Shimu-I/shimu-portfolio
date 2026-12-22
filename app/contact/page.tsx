const links = [
  [
    "Email",
    "jasmin8sultana8shimu@gmail.com",
    "mailto:jasmin8sultana8shimu@gmail.com",
  ],
  [
    "LinkedIn",
    "jasmin-sultana-shimu-i",
    "https://www.linkedin.com/in/jasmin-sultana-shimu-i",
  ],
  ["GitHub", "Shimu-I", "https://github.com/Shimu-I"],
];

export default function Contact() {
  return (
    <>
      <span className="tag">Contact</span>
      <h1>
        Let’s <em>connect</em>
      </h1>
      <p>
        Research roles, collaboration, or just talking AI: I’d love to hear from
        you.
      </p>
      {links.map(([label, text, href]) => (
        <a key={label} href={href} className="card block">
          <small>{label}</small>
          <br />
          {text}
        </a>
      ))}
      <p>Location: Dhaka, Bangladesh</p>
    </>
  );
}
