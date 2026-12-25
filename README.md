# ❄️ Shimu's Portfolio

I always wanted a portfolio that is easy to manage, easy to use, and truly feels like me. After many days of building it with Claude, it is finally here!

**[Visit the live site](https://shimu-portfolio-beta.vercel.app)** and feel free to [leave a comment](https://shimu-portfolio-beta.vercel.app/contact). I would love to hear from you.

[![The front page: my name on a starry winter night with falling snowflakes](docs/home.png)](https://shimu-portfolio-beta.vercel.app)

## 🌌 The inspiration

Winter is my favourite season, yet where I live, I have never seen snow fall. The first time I saw a snowflake, I fell in love with it. I wanted to look at it all the time, so I made a place where it never stops snowing.

I love the night too, especially a winter night with a sky full of stars. Sapphire blue and star constellations are also close to my heart, so they became part of this design.

This is how I always envisioned my portfolio: a quiet, starry winter night that I can visit whenever I want.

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

Imagined and designed by me, **Jasmin Sultana Shimu**, with **Claude** by Anthropic as my helping hand. Together, we brought this vision to life.
