# Put the portfolio online

You will end up with **https://suveenram.github.io**, a public link for LinkedIn, Naukri, your resume or anywhere else.

GitHub Pages is free, but it can only serve files. It can't run .NET. So there are three parts:

- **Part 1** puts the Angular site on GitHub. This is all you need for a working portfolio.
- **Part 2** makes the site email you: contact messages, visits and resume downloads. It takes about five minutes.
- **Part 3** is optional. It puts the .NET API on a free server.

Without part 2, the contact form opens the visitor's own email app with the message filled in, and you get no email about visits or downloads.

---

## Part 1: publish the site on GitHub

### 1. Install the tools

- Git: https://git-scm.com
- Node.js 24 LTS: https://nodejs.org
- .NET 10 SDK, only if you want to run the API: https://dotnet.microsoft.com/download

### 2. Look at it on your PC first

Unzip the project, open a terminal in the folder, and run:

```bash
cd client
npm install
npm start
```

Your browser opens http://localhost:4200. Press Ctrl+C in the terminal to stop.

### 3. Create the repository

1. Open https://github.com/new while signed in as **suveenram**.
2. Repository name: `suveenram.github.io`. It must be exactly this. GitHub gives this name the short address.
3. Choose **Public**.
4. Don't add a README, a .gitignore or a license. The project already has what it needs.
5. Click **Create repository**.

### 4. Send the code

In a terminal, in the main project folder (the one with `client`, `api` and `shared` in it):

```bash
git init -b main
git add .
git commit -m "Portfolio site"
git remote add origin https://github.com/suveenram/suveenram.github.io.git
git push -u origin main
```

If Git asks who you are, set your name and email once with `git config --global user.name "..."` and `git config --global user.email "..."`, then commit again. When you push, a browser window asks you to sign in to GitHub.

Use these commands rather than dragging files into the GitHub website. The drag and drop upload can miss the hidden `.github` folder, and that folder does the publishing.

### 5. Turn on GitHub Pages

1. In the repository, open **Settings**, then **Pages** in the left menu.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.

### 6. Publish

1. Open the **Actions** tab and choose **Publish site** on the left.
2. The first run probably failed, because Pages was still off when you pushed. Click **Run workflow**, then the green **Run workflow** button.
3. Wait for the green tick.

Open **https://suveenram.github.io**. If you see a 404 page, wait a few minutes and refresh.

From now on, every push to `main` publishes the site again.

### Updating a site that is already online

If you have already pushed an earlier version, don't run `git init` again. Copy the new files over your project folder, choose to replace existing files, and run:

```bash
git add .
git commit -m "Update portfolio"
git push
```

### 7. Add the link to LinkedIn

- **Contact info:** on your profile, open **Contact info**, edit it, and add the link under **Website**.
- **Featured:** add a **Featured** section, choose **Add a link**, and paste it. LinkedIn shows the preview picture that comes with the site.

If LinkedIn shows an old preview, paste the link into https://www.linkedin.com/post-inspector/ to refresh it.

---

## Part 2: get email from the site

The site sends email through Web3Forms. It is free for 250 emails a month and needs no card.

### 1. Get your key

1. Open https://web3forms.com and click **Create your Form**.
2. Enter the email address where you want to receive everything, and confirm it from the email they send.
3. Copy the **access key**. It is a long code of letters and numbers with dashes.

This key can only send email to you, so it is safe in a public repository. Passwords and other keys are not.

### 2. Paste it into the site

1. In your repository on GitHub, open `client`, then `public`, then `email-settings.json`.
2. Click the pencil (**Edit this file**).
3. Paste the key between the two quotes after `web3formsKey`, so the line looks like this, with your own key:

   ```json
   "web3formsKey": "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
   ```

4. Click **Commit changes**, then **Commit changes** again.
5. Wait for the green tick on **Publish site** in the **Actions** tab. On your PC, run `git pull` in the project folder.

### 3. Test it

1. Open the site in a private window (Ctrl+Shift+N in Chrome). Stay on it for 10 seconds. You get **Someone visited your portfolio**.
2. Open **Resume** and click **Download**. You get **Resume downloaded**.
3. Fill in the contact form and click **Send message**. You get **Portfolio message from** and the name. Reply to it, and your answer goes to the address typed in the form.

Look in the spam folder the first time, and mark the email as not spam.

### 4. Leave out your own visits

Open https://suveenram.github.io/?me=yes once in each browser you use. The note at the bottom of the page then says that this browser is yours. Open `?me=no` to undo it.

### What the emails tell you

You see the time, the type of device, the time zone, the language, and the site or link the visitor came from. No website can see a visitor's name or email address, unless they type it into the form.

To know where someone came from, put a mark at the end of the link you share:

| Where you share it | Link |
| --- | --- |
| LinkedIn | `https://suveenram.github.io/?from=linkedin` |
| Naukri | `https://suveenram.github.io/?from=naukri` |
| One company's application | `https://suveenram.github.io/?from=company-name` |

The portfolio link inside both resume PDFs is already marked, as `resume` and `one-page-resume`.

A visit counts once per browser per day, after 8 seconds on the page. If you get too many emails, set `emailMeAboutVisits` or `emailMeAboutResumeDownloads` to `false` in `email-settings.json`. When the 250 a month are used up, the contact form tells people to send their message by normal email instead.

---

## Part 3: host the .NET API (optional)

This uses Render to run the API and Resend to send the email. Both have a free plan. Render's free plan blocks normal email (SMTP) ports, which is why the API uses Resend here.

### 1. Get an email key

1. Sign up at https://resend.com **with the email address where you want to receive messages**. Without your own domain, Resend only delivers to the address on your account.
2. Open **API Keys**, create one, and copy it. Never put it in the code.

### 2. Create the server

1. Sign up at https://render.com with your GitHub account.
2. Choose **New**, then **Blueprint**, and pick `suveenram.github.io`. Render reads `render.yaml` from the repository.
3. Render asks for two values:
   - `Email__To`: your email address, the same one you used for Resend
   - `Email__ResendApiKey`: the key you copied
4. Apply it and wait until the service is live.
5. Copy its address, which looks like `https://suveenram-portfolio-api.onrender.com`. Add `/health` to the end and open it. It should say `Healthy`.

### 3. Connect the site to it

1. In the GitHub repository, open **Settings**, **Secrets and variables**, **Actions**, then the **Variables** tab.
2. Click **New repository variable**. Name: `API_BASE_URL`. Value: the Render address, without `/health`.
3. Open **Actions**, **Publish site**, and click **Run workflow**.

If you skipped part 2, the contact form now sends through the API. With a key from part 2, it keeps using that. The time card gets a **Check with the .NET API** button. Send yourself a test message.

A free Render server sleeps after 15 minutes without visitors and takes about a minute to wake up. The form tells people this while they wait. If a message fails, it offers normal email instead, so nothing gets lost.

---

## Change the content

Almost all the text is in **`shared/portfolio.json`**. Edit it, commit and push.

| To change | Edit |
| --- | --- |
| Text, projects, jobs, skills | `shared/portfolio.json` |
| Show your phone number on the page | `phone` in `shared/portfolio.json` |
| Add a link to verify your certificate | `url` under `certifications` in `shared/portfolio.json` |
| Email about visits, downloads and messages | `client/public/email-settings.json` |
| Resume PDFs | Replace the files in `client/public/files`, keeping the same names |
| Colors and fonts | The top of `client/src/styles.css` |
| Picture shown when the link is shared | `client/public/og-image.png`, 1200 by 630 pixels |
| Your own domain | `siteUrl` in `client/src/app/core/content.ts`, the link in `client/src/index.html`, and `Cors:AllowedOrigins` in `api/appsettings.json` |

## Run everything on one server (IIS or Azure)

1. In `client/public/app-config.json`, set `apiBaseUrl` to the address of that server.
2. Run `npm run build` in `client`.
3. Copy everything in `client/dist/portfolio/browser` into `api/wwwroot`.
4. Run `dotnet publish api -c Release -o publish`, and host the `publish` folder like any ASP.NET Core app.

To send email through Gmail there, set `Email__Provider` to `Smtp`, `Email__To` to your address, and `Email__Smtp__Username` and `Email__Smtp__Password` to your Gmail address and an app password.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| The run fails at "Read the Pages address" | Pages is still off. Do step 5 of part 1, then run it again. |
| A README page appears instead of the site | **Source** is set to a branch. Change it to **GitHub Actions** and run it again. |
| 404 at the main address | Check the repository name, and that the run has a green tick. |
| `npm test` fails and names `email-settings.json` | A quote or comma is missing in that file. Compare it with part 2, step 2. |
| The form says the email service did not accept the message | The key in `email-settings.json` is wrong or this month's 250 emails are used up. |
| The form says the server did not answer | Open `/health` on the Render address. The server may be asleep or the address may be wrong. |
| The form says it can't send email yet | `Email__Provider`, `Email__To` or `Email__ResendApiKey` is missing in Render. |
| The form says the message could not be sent | Look at the logs in Render. Usually `Email__To` is not the address on your Resend account. |
