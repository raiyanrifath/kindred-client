# Kindred: Complete Setup Guide for Windows

**Small Acts. Stronger Communities.**

This guide takes you from a brand-new Windows computer to a running Kindred website with **your own** database and **your own** login settings. You do not need any programming experience. Follow the steps in order and do not skip any.

> **How long does it take?** About 60 to 90 minutes the first time. Most of the time is spent installing programs and creating free accounts.

> **What you need:** a Windows 10 or Windows 11 computer, an internet connection, and an email address for creating free accounts (MongoDB Atlas, and optionally GitHub).

---

## Contents

- Part A: Understand what you are installing
- Part B: Install the tools (VS Code, Node.js, Git) (Steps 1 to 3)
- Part C: Get the project and open it (Steps 4 to 7)
- Part D: Create your own MongoDB database (Steps 8 to 13)
- Part E: Create your secrets and GitHub login (Steps 14 to 16)
- Part F: Create and fill in the .env files (Steps 17 to 19)
- Part G: Install, run and connect (Steps 20 to 22)
- Part H: Try the website (Steps 23 and 24)
- Part I: Troubleshooting (Step 25)
- Part J: Final checklist
- Part K (optional): Put Kindred on the internet

> **Why this order?** You first collect your secret values (Part E), then write them into the `.env` files (Part F), so you only edit each file once.

---

## Part A: Understand what you are installing

Kindred is made of **two programs** that work together, plus **one database**:

| Part | Folder | What it does | Address on your computer |
| --- | --- | --- | --- |
| **Frontend** (website) | `kindred-client` | The pages you see. It also handles login (Better Auth). | http://localhost:3000 |
| **Backend** (API server) | `kindred-server` | Saves and loads events, joins and profiles. Checks that each request is allowed. | http://localhost:5000 |
| **Database** | MongoDB Atlas (in the cloud) | Stores users, events and joined events. | Your own free cluster |

![How the parts of Kindred work together](images/diagram-architecture.svg)

Words you will see in this guide:

| Word | Simple meaning |
| --- | --- |
| **Terminal** | A window where you type commands instead of clicking. On Windows it is called **PowerShell**. |
| **Command** | One line of text you type in the terminal and run by pressing **Enter**. |
| **Node.js** | The program that runs Kindred's code. |
| **npm** | Comes with Node.js. It downloads the libraries Kindred needs (`npm install`) and starts the programs (`npm run dev`). |
| **Git** | A tool for downloading (cloning) and saving versions of code. |
| **`.env` file** | A small text file with your private settings (passwords, keys, addresses). Each of the two folders needs its own. |
| **localhost** | "This computer". `http://localhost:3000` means "the website running on my own PC". |

---

## Part B: Install the tools

### Step 1: Install Visual Studio Code (the code editor)

1. Open <https://code.visualstudio.com/download>.
2. Click the big **Windows** button. A file named like `VSCodeUserSetup-x64-....exe` downloads.
3. Open the downloaded file. Accept the agreement and click **Next**.
4. On the **Select Additional Tasks** screen, tick **all** boxes, especially:
   - **Add "Open with Code" action to Windows Explorer file context menu**
   - **Add "Open with Code" action to Windows Explorer directory context menu**
   - **Add to PATH**
5. Click **Install**, then **Finish**.

### Step 2: Install Node.js (version 20.9 or newer)

1. Open <https://nodejs.org/en/download>.
2. Download the **LTS** ("Long Term Support") **Windows Installer (.msi)** for **x64**.
3. Open the downloaded `.msi` file and click **Next** on every screen, keeping the default options. On the "Tools for Native Modules" screen you do **not** need to tick the box.
4. Click **Install**, allow the Windows permission request, then click **Finish**.

### Step 3: Install Git

1. Open <https://git-scm.com/downloads/win>.
2. Click **Click here to download** (the 64-bit Windows installer).
3. Open the file and click **Next** on every screen. The default choices are fine.
4. Click **Install**, then **Finish**.

> **Important:** After installing all three programs, **restart your computer**. This makes Windows notice the new `node`, `npm` and `git` commands.

**Check that everything is installed.** Press the **Windows key**, type `PowerShell`, and open **Windows PowerShell**. Type each command below and press **Enter** after each one:

```powershell
node -v
npm -v
git --version
```

You should see version numbers, for example `v22.12.0`, `10.9.0` and `git version 2.47.1`. The exact numbers can be different. `node -v` must be **v20.9.0 or higher**.

> If you see *"is not recognized as the name of a cmdlet"*, the program is not installed correctly, or you have not restarted yet. See Troubleshooting, problem 1.

**One-time PowerShell setting.** Windows sometimes blocks `npm` with the message *"running scripts is disabled on this system"*. To prevent this, run this command once in PowerShell. Type `Y` and press **Enter** if it asks:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

This only allows scripts for your own Windows user and is the setting Microsoft recommends for developers.

---

## Part C: Get the project and open it

### Step 4: Download (clone) the project

We will put the project in a short, simple folder: **`C:\Kindred`**. Short paths without spaces avoid many problems. Do not use OneDrive or Desktop folders.

When finished, the folders must look like this:

```text
C:\Kindred
├── kindred-client      <- frontend (has its own package.json)
├── kindred-server      <- backend  (has its own package.json)
├── SETUP_GUIDE.md
└── KINDRED_COMPLETE_SETUP_GUIDE.pdf
```

**Option A: You received a ZIP file**

1. Save `Kindred.zip` somewhere easy, for example your **Downloads** folder.
2. Right-click `Kindred.zip` and choose **Extract All...**.
3. In the box **"Files will be extracted to this folder"**, delete the text that is there and type exactly:

   ```text
   C:\Kindred
   ```

4. Click **Extract**. Windows creates the folder and opens it.
5. **Check:** you must see `kindred-client`, `kindred-server`, `SETUP_GUIDE.md` and this PDF **directly** inside `C:\Kindred`. The file `C:\Kindred\kindred-client\package.json` must exist. If you see an extra folder level instead, such as `C:\Kindred\Kindred\kindred-client`, delete `C:\Kindred` and repeat step 3 carefully.

> The ZIP does not contain any `.env` files or passwords. You create your own in Part F.

**Option B: The project is on GitHub (two repositories)**

Open PowerShell and run these commands one by one. Replace `YOUR-GITHUB-USERNAME` with the account that owns the repositories:

```powershell
cd C:\
mkdir Kindred
cd Kindred
git clone https://github.com/YOUR-GITHUB-USERNAME/kindred-client.git
git clone https://github.com/YOUR-GITHUB-USERNAME/kindred-server.git
```

### Step 5: Open the project in VS Code

1. Open **File Explorer** and go to `C:\`.
2. Right-click the **Kindred** folder and choose **Open with Code**. On Windows 11 you may first need to click **Show more options**.
3. If VS Code asks *"Do you trust the authors of the files in this folder?"*, click **Yes, I trust the authors**.
4. On the left side (the **Explorer** panel) you now see `kindred-client` and `kindred-server`. Click the small arrow next to each folder to open it and see its files.

### Step 6: Open a PowerShell terminal inside VS Code

1. In VS Code's top menu click **Terminal > New Terminal** (shortcut: **Ctrl + `**, the key above Tab).
2. A panel opens at the bottom. Its prompt looks like `PS C:\Kindred>`.
3. If it does not say **powershell** on the right side of the panel, click the small **v** arrow next to the **+** and choose **PowerShell**.

**Showing hidden file endings (recommended).** In File Explorer, click **View > Show > File name extensions** (Windows 11) or tick **View > File name extensions** (Windows 10). This lets you see whether a file is really called `.env` or `.env.txt`.

### Step 7: The only commands you need

| Command | What it does | Example |
| --- | --- | --- |
| `cd <folder>` | **C**hange **d**irectory: go into a folder | `cd C:\Kindred\kindred-server` |
| `cd ..` | Go up one folder | |
| `ls` | List the files in the current folder | |
| `Copy-Item "a" "b"` | Copy file `a` to a new file `b` | `Copy-Item ".env.example" ".env"` |
| `npm install` | Download the libraries the project needs | |
| `npm run dev` | Start the program in development mode | |
| **Ctrl + C** | Stop the running program in this terminal | |
| **Up arrow** | Show the previous command again | |

> **Tip:** Copy a command from this guide, click inside the terminal, and paste it with **right-click** or **Ctrl + V**. Then press **Enter**.

---

## Part D: Create your own MongoDB database

MongoDB Atlas gives you a free cloud database. You will create **your own**, so you will have your own data and your own password.

> Website screens change from time to time. If a button has a slightly different name, look for the closest match. The steps stay the same.

### Step 8: Create a MongoDB Atlas account

1. Open <https://www.mongodb.com/cloud/atlas/register>.
2. Sign up with your email (or **Sign up with Google**) and verify your email address if asked.
3. Answer the short welcome questions in any way you like (for example: *Learn MongoDB*, *JavaScript*).

### Step 9: Create a free cluster

1. On the **Deploy your cluster** page, choose the **Free** option (it may be called **M0** or **Free**).
2. **Provider:** any (for example AWS). **Region:** choose one close to you, for example **Mumbai (ap-south-1)** or **Singapore**.
3. **Name:** you can keep `Cluster0`.
4. Click **Create Deployment** (or **Create Cluster**). Creating the cluster takes 1 to 3 minutes.

### Step 10: Create a database user

Atlas will show a **Connect to Cluster0** screen with a **Create a database user** section. If not, go to **Security > Database Access > Add New Database User**.

1. **Authentication method:** Password.
2. **Username:** for example `kindred_admin`.
3. **Password:** click **Autogenerate Secure Password**, or type your own. **Use only letters and numbers** (for example `Kindred2026Secure`). Symbols such as `@ : / ? # %` break the connection string.
4. **Write the username and password down.** You will need them in Step 13.
5. Click **Create Database User**.

### Step 11: Database permissions

When you add the user through **Database Access**, set **Database User Privileges** to **Built-in Role: Read and write to any database** (or **Atlas admin**), then click **Add User**. The user from Step 10 gets suitable permissions automatically.

Kindred creates its collections (`events`, `joinedEvents`, `user`, `session`, `account`, `verification`, `jwks`) **automatically** the first time it runs. You do not need to create them yourself.

### Step 12: Network access (allow your computer to connect)

1. Left menu: **Security > Network Access** (or **Database & Network Access > IP Access List**).
2. Click **Add IP Address**.
3. Choose one:
   - **Add Current IP Address** is the most secure, but you must repeat this whenever your internet IP changes.
   - **Allow Access from Anywhere** (`0.0.0.0/0`) is the easiest and is also required later if you deploy to Vercel or Render. Your database is still protected by the username and password.
4. Click **Confirm**. Wait until the status shows **Active** (about 1 minute).

### Step 13: Copy your connection string (MongoDB URI)

1. Left menu: **Database > Clusters**. Click **Connect** next to your cluster.
2. Choose **Drivers**. **Driver:** Node.js, **Version:** the latest.
3. Copy the connection string. It looks like this (example only):

   ```text
   mongodb+srv://kindred_admin:<db_password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
   ```

4. Paste it into Notepad and replace **`<db_password>`** (including the `<` and `>`) with your real password from Step 10:

   ```text
   mongodb+srv://kindred_admin:Kindred2026Secure@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
   ```

5. Keep this text. It is your **MONGODB_URI**. Treat it like a password.

---

## Part E: Create your secrets and GitHub login

### Step 14: Create a GitHub OAuth app (for "Continue with GitHub")

This step is **optional**. If you skip it, email and password login works normally and the GitHub button is shown as disabled.

1. Create a free GitHub account at <https://github.com/signup> if you do not have one, and log in.
2. Open <https://github.com/settings/developers>. This is **Settings > Developer settings > OAuth Apps**.
3. Click **New OAuth App** (or **Register a new application**).
4. Fill in **exactly**:

   | Field | Value |
   | --- | --- |
   | Application name | `Kindred Local` |
   | Homepage URL | `http://localhost:3000` |
   | Application description | (optional) |
   | Authorization callback URL | `http://localhost:3000/api/auth/callback/github` |

5. Leave **Enable Device Flow** unticked and click **Register application**.

### Step 15: Get your GitHub Client ID and Client Secret

1. On the app page you now see the **Client ID** (it starts with `Ov23` or `Iv1`). Copy it into Notepad. This is your **GITHUB_CLIENT_ID**.
2. Click **Generate a new client secret**. GitHub may ask for your password.
3. Copy the secret **immediately**. GitHub shows it only once. This is your **GITHUB_CLIENT_SECRET**.

### Step 16: Generate a secure Better Auth secret

Better Auth needs a long random secret to protect login sessions. In the VS Code terminal run:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

It prints about 43 random characters, for example `q3V9...` (yours will be different). Copy it into Notepad. This is your **BETTER_AUTH_SECRET**. Never share it, and never reuse the example from this guide.

You should now have these values in Notepad:

```text
MONGODB_URI          = mongodb+srv://kindred_admin:...@cluster0.xxxxx.mongodb.net/?...
BETTER_AUTH_SECRET   = (43 random characters)
GITHUB_CLIENT_ID     = Ov23...        (optional)
GITHUB_CLIENT_SECRET = 1a2b3c...      (optional)
```

---

## Part F: The .env files

### Step 17: Understand the two .env files

Each folder needs its **own** `.env` file, placed **directly inside that folder**, next to its `package.json`:

- `C:\Kindred\kindred-client\.env`: settings for the **website** (login, database, address of the API)
- `C:\Kindred\kindred-server\.env`: settings for the **API server** (database, which website may call it)

Each folder already contains a template named **`.env.example`**, with fake example values and an explanation above every line. You do **not** create an empty file. You **copy** the template and then edit the copy.

![Make a .env file next to each .env.example](images/diagram-env-files.svg)

> **Never** upload `.env` files to GitHub or send them to anyone. The project's `.gitignore` already stops Git from uploading them.

### Step 18: Create the real .env files from .env.example

**Frontend.** In the VS Code terminal run:

```powershell
cd C:\Kindred\kindred-client
Copy-Item ".env.example" ".env"
```

**Backend.** Then run:

```powershell
cd C:\Kindred\kindred-server
Copy-Item ".env.example" ".env"
```

**Check.** Each command below should print `True`:

```powershell
Test-Path C:\Kindred\kindred-client\.env
Test-Path C:\Kindred\kindred-server\.env
```

In the VS Code Explorer you now see a `.env` file inside each folder. Click the refresh icon at the top of the Explorer if you do not see it yet.

**Do not do it like this:**

- Do **not** create the file with Notepad's *Save As* and the type *Text Documents*. Windows then saves it as `.env.txt`, which Kindred cannot read. If you must use Notepad, choose **Save as type: All Files (\*.\*)** and type the name `.env`.
- Do **not** rename `.env.example` itself. Keep it and make a copy.
- Do **not** put `.env` in `C:\Kindred`. It must be inside `kindred-client` and inside `kindred-server`.

If you prefer clicking: in the VS Code Explorer, right-click `.env.example` and choose **Copy**, right-click the same folder and choose **Paste**, then right-click the new file `.env copy.example`, choose **Rename**, and type exactly `.env`.

### Step 19: Fill in every value

Open each `.env` in VS Code (click it in the Explorer), replace the example values, and **save with Ctrl + S**.

**Rules for writing values:**

- Use the format `NAME=value`, with no spaces around `=` and no quotes.
- Keep each setting on one line.
- Lines starting with `#` are comments and are ignored.

#### Frontend: `C:\Kindred\kindred-client\.env`

```dotenv
BETTER_AUTH_SECRET=paste-your-43-character-secret-from-step-16
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://kindred_admin:Kindred2026Secure@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
MONGODB_DB_NAME=kindred
GITHUB_CLIENT_ID=paste-your-client-id-or-leave-empty
GITHUB_CLIENT_SECRET=paste-your-client-secret-or-leave-empty
NEXT_PUBLIC_API_URL=http://localhost:5000
```

| Variable | Where the value comes from | Change it? |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Step 16 (at least 32 characters) | **Yes:** your own secret |
| `BETTER_AUTH_URL` | The website address | **No** on your computer. Keep `http://localhost:3000`, with no `/` at the end |
| `MONGODB_URI` | Step 13 | **Yes:** your own connection string |
| `MONGODB_DB_NAME` | Any simple name | Keep `kindred` (letters, numbers, `-` and `_` only) |
| `GITHUB_CLIENT_ID` | Step 15 | Yes, or leave empty (`GITHUB_CLIENT_ID=`) |
| `GITHUB_CLIENT_SECRET` | Step 15 | Yes, or leave empty |
| `NEXT_PUBLIC_API_URL` | The backend address | **No** on your computer. Keep `http://localhost:5000` |

> **GitHub is optional, but both values go together.** If you skip GitHub login, leave **both** GitHub lines empty. If only one of them is filled in, the GitHub button stays disabled.

#### Backend: `C:\Kindred\kindred-server\.env`

```dotenv
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://kindred_admin:Kindred2026Secure@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
MONGODB_DB_NAME=kindred
CLIENT_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
```

| Variable | Meaning | Change it? |
| --- | --- | --- |
| `PORT` | Port of the API | **No.** Keep `5000`. It must match the number in `NEXT_PUBLIC_API_URL` |
| `NODE_ENV` | Mode | **No.** Keep `development` |
| `MONGODB_URI` | Your database | **Yes:** exactly the same as in the frontend `.env` |
| `MONGODB_DB_NAME` | Database name | Exactly the same as in the frontend `.env` |
| `CLIENT_URL` | The website that is allowed to call the API (CORS) | **No.** Keep `http://localhost:3000` |
| `BETTER_AUTH_URL` | Where the API downloads the login keys (JWKS) from | **No.** Must be exactly the same as in the frontend `.env` |

> **The three values that must match in both files:** `MONGODB_URI`, `MONGODB_DB_NAME` and `BETTER_AUTH_URL`. If they differ, logins will work but the API will answer *"Invalid access token"*, or you will see two different, empty databases.

---

## Part G: Install, run and connect

### Step 20: Install the project libraries

Each folder needs its own `npm install`. This downloads a few hundred MB and can take 2 to 5 minutes.

```powershell
cd C:\Kindred\kindred-server
npm install
```

```powershell
cd C:\Kindred\kindred-client
npm install
```

Wait until the prompt `PS C:\Kindred\...>` comes back. Messages that start with `npm warn` (for example about *deprecated* packages, *install-scripts* or *funding*) are normal and can be ignored. Only lines with `npm error` are a problem. See Troubleshooting if you get one.

### Step 21: Run the backend and the frontend (two terminals)

Both programs must run **at the same time**, each in its **own** terminal. **Start the backend first.**

![Run the backend and the frontend in two terminals](images/diagram-two-terminals.svg)

**Terminal 1: backend.**

```powershell
cd C:\Kindred\kindred-server
npm run dev
```

Wait for these lines:

```text
[kindred-server] MongoDB connected and indexes are ready.
[kindred-server] API running on http://localhost:5000
```

**Terminal 2: frontend.** Click the **+** in the terminal panel to open a second terminal, then run:

```powershell
cd C:\Kindred\kindred-client
npm run dev
```

Wait for `Ready` and `Local: http://localhost:3000`.

> In development mode Next.js shows a small round **N** button in the bottom-left corner of the website. It is a developer tool and can be ignored.

> **Leave both terminals open** while you use the website. Closing a terminal or pressing **Ctrl + C** stops that program. To start again later, repeat Step 21. You do not need to repeat `npm install`.

### Step 22: Check the database connection

1. In your browser open <http://localhost:5000/health>. You should see that `status` is `"ok"` and `database` is `"connected"` (your browser may show all of it on one line):

   ![The health check page of the API](images/server-health.png)

2. **Optional: add sample events.** So that the website does not look empty, you can add 7 example events (winter clothes in Mirpur, cleanup in Sylhet, and others). In a **third** terminal run:

   ```powershell
   cd C:\Kindred\kindred-server
   npm run seed
   ```

   Expected output: `[seed] Inserted 7 sample events into "kindred".` Running it again does nothing harmful. It says the samples already exist.

3. Open **<http://localhost:3000>**. You should see the Kindred home page:

   ![Kindred home page](images/app-home.png)

If the home page says *"The Kindred server could not be reached"*, the backend (Terminal 1) is not running. Start it and refresh the page.

---

## Part H: Try the website

### Step 23: Register your first account

1. Click **Join Kindred** (top right).
2. Enter your name and email. **Photo URL** is optional: paste a link to a picture, or leave it empty.
3. Choose a password with **at least 6 characters, one uppercase letter and one lowercase letter** (for example `Kindred2026`). The ticks below the field turn green when a rule is met.
4. Click **Create account**. You are logged in automatically and see *"Welcome to Kindred"*.

![Registration page](images/app-register.png)

**Try GitHub login (if you completed Steps 14 and 15):** log out (click your picture, then **Log out**), go to **Log in**, and click **Continue with GitHub**.

### Step 24: Test creating and joining events

**Create an event**

1. Click **Create Event**.
2. Fill in the title, choose a category, pick a **future** date and time (Bangladesh time), type a location and a description of at least 20 characters.
3. For the image, paste a picture link, or click **Use a suggested photo**.
4. Click **Publish event**. You see *"Event created successfully!"* and land on **Upcoming Events**, where your event is listed.

![Create event form](images/app-create-event.png)

**Join an event (needs a second account)**

The organizer of an event cannot join their own event, so use a second account:

1. Open a **private window** (Edge: **Ctrl + Shift + N**; Chrome: **Ctrl + Shift + N**) and go to <http://localhost:3000/upcoming-events>.
2. Click your event. As a guest you see **Log in to join**:

   ![Event details as a guest](images/app-event-guest.png)

3. Click it, then **Create a free account** and register a second user (another email). You are taken **back to the event**.
4. Click **Join this event**. The count goes up to 1 and the button changes to *"You have joined this event"*. Joining twice is not possible.

   ![After joining an event](images/app-event-joined.png)

5. Open **Joined Events**. The event is listed there.

**Edit and delete (as the organizer)**

Back in the first window, open **Manage Events**. Use **Edit** to change details, or **Delete** (with a confirmation box). Only the organizer sees and can change their events. The server refuses everyone else with *403 Forbidden*.

![Manage events dashboard](images/app-manage-events.png)

**Also try:** the **sun/moon** button (light and dark theme, remembered after refresh), **My profile** (change your name or photo), the search and filters on **Upcoming Events**, and refreshing any page while logged in (you stay logged in).

**Optional: automatic full test.** With both programs running, this command checks the whole system (it creates two test accounts and takes about 2 minutes):

```powershell
cd C:\Kindred\kindred-server
npm run e2e
```

It should end with `E2E RESULT: 61 passed, 0 failed`.

---

## Part I: Troubleshooting

### Step 25: Common problems and fixes

**1. `node`, `npm` or `git` "is not recognized as the name of a cmdlet..."**
The program is not installed, or Windows has not noticed it yet. Restart the computer. If it still fails, reinstall Node.js or Git (Steps 2 and 3) and keep the default options, which add them to PATH.

**2. "npm.ps1 cannot be loaded because running scripts is disabled on this system"**
Run this once, then close and reopen the terminal:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

**3. "Invalid or missing environment variables in kindred-server/.env" (or kindred-client/.env)**
The message lists which variable is wrong. Check that:
- the file is named exactly `.env` (not `.env.txt`, see problem 4) and is inside the correct folder;
- every line is `NAME=value` with no spaces around `=`;
- `BETTER_AUTH_SECRET` is at least 32 characters;
- `BETTER_AUTH_URL` starts with `http://`;
- `MONGODB_URI` starts with `mongodb+srv://` or `mongodb://`.

After changing `.env`, stop the program with **Ctrl + C** and start it again with `npm run dev`.

**4. My file is called `.env.txt`**
Turn on file name extensions (Step 6). Then rename it in PowerShell:

```powershell
cd C:\Kindred\kindred-client
Rename-Item ".env.txt" ".env"
```

(Use `C:\Kindred\kindred-server` for the backend.)

**5. "MongoServerSelectionError", "querySrv ENOTFOUND" or a timeout when the backend starts**
- Atlas **Network Access** does not include your IP. Add it or allow `0.0.0.0/0` (Step 12), wait 1 minute, and try again.
- The cluster name in `MONGODB_URI` is mistyped. Copy it again from Atlas (Step 13).
- Your network blocks MongoDB (some university or office Wi-Fi). Try a mobile hotspot.

**6. "bad auth : authentication failed"**
The username or password in `MONGODB_URI` is wrong, or you left `<db_password>` in it. In Atlas **Database Access**, edit the user, set a new password with letters and numbers only, and update `MONGODB_URI` in **both** `.env` files.

**7. "Error: listen EADDRINUSE: address already in use :::5000" (or :::3000)**
That program is already running in another terminal. Use that terminal, or close all terminals and start again. Still stuck? Find and stop the program that uses the port:

```powershell
Get-NetTCPConnection -LocalPort 5000 | Select-Object OwningProcess
Stop-Process -Id <the number shown>
```

**8. The website says "Cannot reach the Kindred server" or "The Kindred server could not be reached"**
The backend is not running, or `NEXT_PUBLIC_API_URL` is wrong. Start Terminal 1 (Step 21) and check that <http://localhost:5000/health> works. If you changed `NEXT_PUBLIC_API_URL`, restart the frontend.

**9. "The authentication service is unreachable" or "Invalid access token" after logging in**
- The backend could not download the login keys. Make sure the frontend is running and that `BETTER_AUTH_URL` is **identical** in both `.env` files (`http://localhost:3000`, with no `/` at the end). Restart both programs.
- `MONGODB_URI` or `MONGODB_DB_NAME` differ between the two files. Make them identical.

**10. "Too many requests. Please try again later."**
Better Auth protects login and registration against password guessing: only 3 attempts per 10 seconds are allowed. Wait 10 seconds and try again.

**11. "An account with this email already exists"**
That email is already registered. Log in instead, or use another email.

**12. The GitHub button is grey, or GitHub shows "redirect_uri is not associated with this application"**
- Grey button: `GITHUB_CLIENT_ID` and/or `GITHUB_CLIENT_SECRET` are empty. Fill in both and restart the frontend.
- redirect_uri error: in your GitHub OAuth App the callback URL must be exactly `http://localhost:3000/api/auth/callback/github`.

**13. An event picture shows "Image unavailable"**
The link is not a direct image link, or the image was removed. Use a link that opens only the picture (it often ends with `.jpg` or `.png`), or click **Use a suggested photo**.

**14. "The event date must be in the future"**
Events cannot be created in the past. Choose a later date or time (times are in Bangladesh time, GMT+6).

**15. `npm install` shows `npm error` or `ERESOLVE`**
Check your internet connection, then run it again. If it still fails, delete the `node_modules` folder and try again:

```powershell
Remove-Item -Recurse -Force node_modules
npm install
```

**16. I changed `.env` but nothing changed**
`.env` is read only when a program starts. Stop both programs (**Ctrl + C**) and start them again (Step 21).

**17. Where do I see what went wrong?**
Look at the terminals. The backend prints every request, for example `WARN  POST /api/events 400 - 12ms`. Errors appear in red. Copy the exact message when you ask someone for help, and **never** share your `.env` file.

---

## Part J: Final checklist

Tick every line before you ask for help.

**Tools**

- [ ] `node -v` shows v20.9.0 or higher
- [ ] `npm -v` and `git --version` show version numbers

**Folders**

- [ ] `C:\Kindred\kindred-client\package.json` exists
- [ ] `C:\Kindred\kindred-server\package.json` exists

**Frontend `.env`** (`C:\Kindred\kindred-client\.env`)

- [ ] The file name is exactly `.env` (with file name extensions turned on)
- [ ] `BETTER_AUTH_SECRET` is your own value with 32 or more characters
- [ ] `BETTER_AUTH_URL=http://localhost:3000`
- [ ] `MONGODB_URI` is your own string, with your real password and no `<` `>`
- [ ] `MONGODB_DB_NAME=kindred`
- [ ] `NEXT_PUBLIC_API_URL=http://localhost:5000`
- [ ] Both GitHub values are filled in, or both are empty

**Backend `.env`** (`C:\Kindred\kindred-server\.env`)

- [ ] The file name is exactly `.env`
- [ ] `PORT=5000`
- [ ] `MONGODB_URI` is **identical** to the frontend's
- [ ] `MONGODB_DB_NAME` is **identical** to the frontend's
- [ ] `CLIENT_URL=http://localhost:3000`
- [ ] `BETTER_AUTH_URL=http://localhost:3000` (**identical** to the frontend's)

**Atlas**

- [ ] The database user exists and you know its password
- [ ] Network Access contains your IP or `0.0.0.0/0` and shows **Active**

**Running**

- [ ] Terminal 1 (`kindred-server`) shows `API running on http://localhost:5000`
- [ ] Terminal 2 (`kindred-client`) shows `Ready`
- [ ] <http://localhost:5000/health> shows `"database":"connected"`
- [ ] <http://localhost:3000> shows the Kindred home page

---

## Part K (optional): Put Kindred on the internet

You only need this to publish the website. You need free accounts on **GitHub**, **Vercel** (<https://vercel.com/signup>) and **Render** (<https://dashboard.render.com/register>).

1. **Upload both folders to GitHub** as two separate repositories (`kindred-client` and `kindred-server`). The `.env` files are ignored automatically and must stay private.
2. **Atlas:** in Network Access, allow `0.0.0.0/0`, because Vercel and Render use changing addresses.
3. **Deploy the backend on Render:** **New > Blueprint** and choose the `kindred-server` repository (it contains `render.yaml`). Alternatively choose **New > Web Service** with build command `npm ci --include=dev && npm run build`, start command `npm start` and health check path `/health`. Add the variables `MONGODB_URI`, `MONGODB_DB_NAME=kindred`, `NODE_ENV=production`, and for now `CLIENT_URL` and `BETTER_AUTH_URL` set to `https://example.com`. Copy your Render address, for example `https://kindred-server.onrender.com`.
4. **Deploy the frontend on Vercel:** **Add New > Project**, import `kindred-client`, and add the environment variables:
   - `BETTER_AUTH_SECRET`: a **new** secret (Step 16)
   - `BETTER_AUTH_URL`: your Vercel address, for example `https://kindred-yourname.vercel.app` (Vercel shows it after the first deploy; then update this value and click **Redeploy**)
   - `MONGODB_URI` and `MONGODB_DB_NAME`: the same as on Render
   - `NEXT_PUBLIC_API_URL`: your Render address
   - `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`: from a **second** GitHub OAuth App with Homepage `https://kindred-yourname.vercel.app` and callback `https://kindred-yourname.vercel.app/api/auth/callback/github`
5. **Back on Render:** set `CLIENT_URL` and `BETTER_AUTH_URL` to your Vercel address (no `/` at the end). Render redeploys automatically.
6. **Test:** open `https://YOUR-RENDER-ADDRESS/health`, then your Vercel address. Register, create an event and join it. The free Render plan sleeps after 15 minutes without visitors, so the first request afterwards can take 30 to 60 seconds.
7. **Optional:** check the deployment automatically from your computer:

   ```powershell
   cd C:\Kindred\kindred-server
   $env:WEB_URL="https://kindred-yourname.vercel.app"; $env:API_URL="https://kindred-server.onrender.com"; npm run e2e
   ```

---

### Useful official links

- Visual Studio Code: <https://code.visualstudio.com/docs>
- Node.js: <https://nodejs.org/en/download>
- Git: <https://git-scm.com/downloads/win>
- MongoDB Atlas getting started: <https://www.mongodb.com/docs/atlas/getting-started/>
- GitHub OAuth Apps: <https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app>
- Better Auth: <https://www.better-auth.com/docs>
- Next.js: <https://nextjs.org/docs>
- Vercel: <https://vercel.com/docs>
- Render: <https://render.com/docs/deploy-node-express-app>
