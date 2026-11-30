# 🎟️ QRoll Call

A QR-based event registration and check-in system. Attendees register on a web form, receive a unique QR ticket by email, and are scanned in at the entrance on event day. Organizers get a live attendance list, and the system works for any event, not just one.

Project 3 of Group 9, Polytechnic University of the Philippines (PUP), for the course INTE 301 Systems Integration and Architecture.

## 📚 Project Resources

| Resource                          | Link                                                 |
| --------------------------------- | ---------------------------------------------------- |
| 🌐 Live app                       | https://qroll-call.pages.dev                         |
| 📄 Project overview               | [docs/PROJECT.md](docs/PROJECT.md)                   |
| 🔀 Flowchart                      | [docs/flowchart.md](docs/flowchart.md)               |
| 🧪 Test log (stage verifications) | [docs/TEST_LOG.md](docs/TEST_LOG.md)                 |
| 📑 Contracts between roles        | [docs/CONTRACTS.md](docs/CONTRACTS.md)               |
| 💻 Source code                    | https://github.com/migeltan/QRoll-Call (main branch) |

## 📸 Screenshots

| Attendee side                                                                                | Staff side                                                                                           |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Registration form**                                                                        | **Check-in scanner**                                                                                 |
| ![Registration form with the live ticket preview](docs/screenshots/01-registration-form.png) | ![Staff check-in scanner reading a QR code with the camera](docs/screenshots/04-checkin-scanner.png) |
| **Pass issued**                                                                              |                                                                                                      |
| ![Confirmation page after registering](docs/screenshots/02-pass-issued.png)                  |                                                                                                      |
| **Ticket email**                                                                             |                                                                                                      |
| ![Ticket email with the unique QR code](docs/screenshots/03-ticket-email.png)                |                                                                                                      |

## 💡 About the Project

Checking people in by hand at an event is slow, and paper lists get lost. QRoll Call replaces that with a short flow: the attendee fills out one form, gets a QR ticket in their inbox, and staff scan it at the door. The system marks them as "Checked In" and flags any second use of the same ticket.

**Important:** one deployment runs one event. Payments, seat assignment and multi-event management are out of scope for now.

## 👥 Who will use it

| User           | What they will do                                                                                                 |
| -------------- | ----------------------------------------------------------------------------------------------------------------- |
| Attendee       | Fills out the registration form, receives a confirmation email with their QR ticket, and shows it at the entrance |
| Organizer      | Manages the registration list, monitors submissions, exports the attendee list, and reviews attendance            |
| Check-in Staff | Scans QR codes on event day and confirms attendees are marked as "Checked In"                                     |

## ✨ Features

**For attendewes**

- Register with Full Name, Email Address, Organization and Contact Number (validated before submit)
- A duplicate email is rejected with a clear message
- Receive a confirmation email with a unique QR ticket

**For organizers and check-in staff**

- Staff sign-in (email + password), no sign-up page
- Scanner page: camera scan, manual token entry, or a USB barcode scanner
- Clear results: **Checked In**, **Already checked in** (with the first scan time) or **Invalid QR code**
- Attendee list with search, status and **Export CSV**, which is also the backup list if the internet fails

## 🔍 How It Works

1. **Register.** The attendee submits the form. The app calls the database function `register_attendee()`.
2. **Generate.** A new row in `attendees` triggers a database webhook that calls the `send-ticket` Edge Function. It creates a QR code from the attendee's random `qr_token` (never their email) and stores the PNG in the `qr-codes` bucket.
3. **Email.** The same function emails the ticket with the QR embedded, then records `email_sent_at`.
4. **Scan.** On event day staff sign in and scan the QR. The scanner calls `check_in()`.
5. **Result.** The first valid scan marks the attendee `checked_in`. A second scan returns "already checked in" and changes nothing.

### Who can see what

Access rules are enforced in the database with Row-Level Security (RLS), so they hold even if the frontend has a bug.

| Rule                            | Example                                                                      |
| ------------------------------- | ---------------------------------------------------------------------------- |
| The public can only register    | Anyone can call `register_attendee()`, but nobody can read the attendee list |
| Only staff read the list        | A visitor can't open the attendee table, only signed-in staff can            |
| Only staff check people in      | Calling `check_in()` without a staff account is denied                       |
| Check-in is atomic and one-time | The second scan of a ticket never changes its original check-in time         |

## ✅ Definition of Success

- An attendee can submit the form (Full Name, Email Address, Organization, Contact Number) and the data is saved accurately in the database.
- Every new entry automatically gets a unique QR code, with no manual work.
- The attendee receives a confirmation email shortly after registering, and the QR code displays correctly in it.
- Scanning a QR code on a check-in device marks that attendee as "Checked In."
- A QR code can't be used to check in twice, and a duplicate scan is flagged.
- The system is tested end to end (form → QR → email → scan), with a backup plan (an exported attendee list and a local Supabase copy) in case the internet fails on event day.

## 📦 In Scope and Out of Scope

| In scope (MVP)                                | Out of scope (for now)                          |
| --------------------------------------------- | ----------------------------------------------- |
| Online registration form with required fields | Online payments or ticket sales                 |
| Database storage of entries                   | Seat or table assignments                       |
| Automatic unique QR code generation           | Mobile app                                      |
| Automated confirmation email with QR ticket   | Event schedule or reminder emails               |
| Check-in scanning and "Checked In" status     | Walk-in registration on event day               |
| Test submission verification at every stage   | Analytics dashboards beyond the attendance list |

## 👥 Roles

| #   | Member          | Role                                | Side                                  | What they did                                                                                              |
| --- | --------------- | ----------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1   | Tan, Migel      | Project Lead / DevOps / Integration | Both (infrastructure)                 | Repo, hosted Supabase project, Cloudflare Pages, environment files, reviews and merges, end-to-end testing |
| 2   | Panen, Niño     | Database / Supabase                 | Backend                               | `attendees` table, RLS policies, `register_attendee()` and `check_in()`, storage bucket, seed data         |
| 3   | Baquing, Jaycee | QR Generation + Email Automation    | Backend                               | `send-ticket` Edge Function: QR generation, ticket email, database webhook                                 |
| 4   | Aurel, Nicole   | Registration Form + App Shell       | Frontend                              | Registration form and validation, success page, app layout and theme                                       |
| 5   | Orate, Gwen     | Staff Auth + Check-in Scanner       | Frontend (plus one backend migration) | Staff login and route guard, scanner page, attendee list and CSV export, staff roles migration             |

## 🧰 Technology Stack

| Layer           | Tool                                                                                            |
| --------------- | ----------------------------------------------------------------------------------------------- |
| Frontend        | Angular 22 + Angular Material                                                                   |
| Database        | Supabase Postgres                                                                               |
| Auth            | Supabase Auth (email + password, staff only)                                                    |
| File storage    | Supabase Storage (`qr-codes` bucket)                                                            |
| Access control  | Postgres Row-Level Security (RLS)                                                               |
| Custom logic    | Postgres functions (RPC): `register_attendee`, `check_in`, `is_staff`                           |
| QR + email      | Supabase Edge Function (Deno) with `qrcode`, sending through Gmail SMTP (Resend also supported) |
| Scanner         | `html5-qrcode` (browser camera), manual entry, or a USB barcode scanner                         |
| Hosting         | Cloudflare Pages                                                                                |
| Version control | Git + GitHub                                                                                    |
| Offline demo    | Docker Desktop + Supabase CLI (local Supabase)                                                  |

There is no separate backend server: Supabase provides the database, login, file storage and functions, and the rules live in the database.

```
QRoll-Call/
├── frontend/   Angular app (registration form, staff login, scanner, attendee list)
├── backend/    Supabase project (migrations, functions, seed)
├── docs/       Project overview, flowchart, contracts, test log
├── scripts/    Helper scripts (role ownership check)
└── .github/    CI, PR template, code owners
```

## 🚀 Setup

You need: Node.js 22, Git and **Docker Desktop** (running), because the dev app talks to a local Supabase.

**1. Get the code**

```
git clone https://github.com/migeltan/QRoll-Call.git
cd QRoll-Call
```

**2. Start local Supabase**

```
cd backend
npm ci
npm run db:start      # first run downloads images, takes a few minutes
npm run db:reset      # applies all migrations and the seed data
```

**3. Start the frontend**

```
cd ../frontend
npm ci
npm start
```

The development environment file already points to the local Supabase, so there is nothing to configure. Open http://localhost:4200.

**4. Create a staff account (to use the scanner)**

1. Open Supabase Studio at http://127.0.0.1:54323 → Authentication → Users → Add user (tick Auto Confirm).
2. In the SQL Editor run:
   ```sql
   insert into public.staff_profiles (user_id, role)
   select id, 'organizer' from auth.users where email = 'your-staff-email';
   ```
3. Sign in at http://localhost:4200/staff/login.

The seed adds three test attendees. Their QR tokens are `00000000-0000-0000-0000-00000000000a`, `...0b` and `...0c`, so you can test the scanner with the manual box.

**Optional: send real ticket emails locally**

1. Copy `backend/supabase/functions/.env.example` to `backend/supabase/functions/.env` and fill in the Gmail address and app password.
2. In `backend/` run `npm run functions:serve` and leave it running.
3. Register with an email you can read.

**Hosted version:** the live site uses a hosted Supabase project. The production keys are in `frontend/src/environments/environment.ts`, and the email secrets are stored as Supabase function secrets (never in the repo).

## ⚠️ Limitations

- One deployment serves one event.
- Emails sent from a free Gmail account may land in spam, and Gmail limits sending to about 500 a day.
- There is no staff sign-up or forgot-password page; the organizer creates staff accounts in the Supabase dashboard.
- Phone and laptop cameras need HTTPS (`localhost` also works). Without it, use the manual box or a USB scanner.
- The free Supabase tier pauses idle projects, so open the app before any event.
- The repository is public, so never commit real attendee data or secret keys.

## 🛠️ Troubleshooting

| Problem                                                             | Fix                                                                                                |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `port is already allocated` on `db:start`                           | Another local Supabase project is running. Run `npx supabase stop --all` and try again             |
| `Docker Desktop is a prerequisite` or cannot find the Docker engine | Open Docker Desktop and wait until the engine is running                                           |
| Scanner says "Invalid QR code"                                      | The ticket is old (the database was reset) or isn't from this system. Register a new attendee      |
| "This account is not authorized as staff"                           | The user is not in `staff_profiles`. Run the insert from the Setup step                            |
| "Invalid email or password" for a correct password                  | The page shows this for any sign-in failure. Check the project URL and key in the environment file |
| No ticket email arrives locally                                     | `npm run functions:serve` must be running and `functions/.env` filled in. Check spam too           |
| Ticket email is in spam                                             | Open it and click "Not spam"                                                                       |
| Blank page after `git pull`                                         | Run `npm ci` again in `frontend/`                                                                  |
