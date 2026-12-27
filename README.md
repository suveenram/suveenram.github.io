# suveenram.github.io

The portfolio of Suveen Ram, full stack .NET developer. Live at https://suveenram.github.io

- **client/** Angular 22. Every page is written out as plain HTML at build time, so GitHub Pages can host it.
- **api/** ASP.NET Core Web API on .NET 10. Can send the contact form, runs the payroll calculator in C#, and serves the site's content as JSON. Optional: the site works without it.
- **shared/** One content file and one set of payroll test cases, used by both.

The invoice demo matches sample supplier invoice lines to items and accounts, in the same order as the Power Automate project it describes. The rules are in `client/src/app/core/invoice-match.ts`.

The time card on the home page calculates a week of pay under California's overtime rules. The rules are written twice, in TypeScript and in C#, and both versions are checked against `shared/payroll-cases.json`.

The site can email its owner about contact messages, visits and resume downloads, through Web3Forms. The key goes in `client/public/email-settings.json`. The code is in `client/src/app/core/inbox.service.ts`.

## Run it

```bash
cd client
npm install
npm start            # http://localhost:4200
```

```bash
cd api
dotnet run           # http://localhost:5080
```

To connect the two on your PC, set `"apiBaseUrl": "http://localhost:5080"` in `client/public/app-config.json`. Set it back to `""` before you push.

## Check it

```bash
cd client && npm test
node scripts/check-api.mjs http://localhost:5080     # with the API running
```

## API

| Method and path | What it does |
| --- | --- |
| `GET /api/portfolio` | Everything on the site as JSON |
| `GET /api/projects` | All projects |
| `GET /api/projects/{slug}` | One project |
| `POST /api/payroll/california` | One week of gross pay |
| `POST /api/contact` | Emails a contact message |
| `GET /health` | Answers `Healthy` |

Try them from Visual Studio with `api/api.http`.

## Publish it

See [docs/HOSTING_GUIDE.md](docs/HOSTING_GUIDE.md).
