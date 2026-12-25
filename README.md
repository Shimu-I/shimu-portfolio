# ❄️ Shimu's Portfolio

I wanted a portfolio that is easy to manage and easy to use. After many days of building it with Claude, it is finally here!

**[Visit the live site](https://shimu-portfolio-beta.vercel.app)** and feel free to [leave a comment](https://shimu-portfolio-beta.vercel.app/contact).

[![The front page: my name on a starry winter night with falling snowflakes](docs/home.png)](https://shimu-portfolio-beta.vercel.app)

## 🌌 The inspiration

Winter is my favourite season, although I have never seen snowfall where I live. The first time I saw a snowflake, I fell in love, and I wanted to look at it all the time.

I also love the night, especially a winter night with a starry sky. Add my favourite colour, sapphire blue, and star constellations, and you have this design. This is how I always imagined my portfolio.

## ✨ Features

- Falling snowflakes, stars and constellations, with a snow on/off button
- Dark and light themes
- Pages for projects, CV, certificates and contact
- A private admin area to edit the site without touching code
- Live preview, so I can check changes before publishing
- A message inbox and simple visitor analytics

## 🛠️ Tech stack

| Part       | Tools                                         |
| ---------- | --------------------------------------------- |
| Frontend   | Next.js, React, TypeScript, Tailwind CSS      |
| Backend    | Next.js server actions and route handlers     |
| Database   | Supabase (PostgreSQL, login and file storage) |
| Deployment | Vercel and Render                             |
| Testing    | Vitest, Playwright and GitHub Actions         |

## 🚧 Limitations

- It runs on free plans, so the Render copy can take a minute to wake up.
- Uploaded pictures and PDFs can be up to 4 MB each.
- Only one person (me) can manage the site.

## 🚀 Future improvements

- My own domain name
- A small blog for my learning and research notes
- A Bangla version of the site

## 💻 Run it yourself

```bash
npm install
cp .env.example .env.local   # add your Supabase URL and anon key
npm run dev
```

The full steps for the database, admin and deployment are in the [setup guide](docs/SETUP.md).

## 💙 Credits

Designed and imagined by **Jasmin Sultana Shimu**, with **Claude** by Anthropic as my helping hand.
