# CaseReview 3D

CaseReview 3D is a small web app for doctors. A doctor logs in, sees a list of their cases and opens one to look at its 3D model: a knee replacement, a shoulder replacement or a skull.

On the review page you can rotate, zoom and pan the model and reset the view. There are five more tools:

- Parts: show or hide each part
- Opacity: make the bone see-through
- Views: jump to the front, side or top
- Explode: pull the parts apart with a slider
- Marker: pin a label on the model and mark it Low, Medium or High

Doctors can also change the case status and write notes. All of it is saved, and the case history shows who changed what and when.

The backend uses FastAPI and SQLite. The frontend uses React, with three.js for the 3D viewer.

## Architecture

It's a client-server app. A React single-page app in the browser talks to a FastAPI REST API, which stores everything in SQLite.

```mermaid
flowchart TD
    A["React app<br/>Pages and the 3D viewer, in the browser"] -->|"/api/v1 requests with a JWT"| B["FastAPI routers<br/>Controllers for login and cases"]
    B --> C["Login and owner checks<br/>get_current_user and get_own_case"]
    C --> D["SQLAlchemy models<br/>User, Case, Marker, Note, History"]
    D --> E[("SQLite")]
```

The backend is split in MVC style: `models.py` holds the tables, the routers in `routers/` act as controllers, and `schemas.py` sets what each response looks like. React is the view. With more time I'd add a service layer, so the routers stay thin.

## Setup

You need these installed first:

- [Git](https://git-scm.com/downloads)
- [Python](https://www.python.org/downloads/) 3.11 or newer
- [Node.js](https://nodejs.org/) 20.19 or newer, which comes with npm

You can check with `git --version`, `python3 --version` and `node --version`. I tested it on Python 3.13 and Node 24. On Windows, type `python` instead of `python3`.

Get the code:

```bash
git clone https://github.com/ShubhamLakhotia-ui/CaseReview3D.git
cd CaseReview3D
```

Start the backend, and leave it running:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -m app.seed
python -m uvicorn app.main:app --reload
```

Open a second terminal in the `CaseReview3D` folder and start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173.

`python -m app.seed` fills the database with the demo doctors and cases. Run it again any time to start fresh.

## Test logins

Both accounts use the password `password123`.

| Doctor | Email | Role | Cases |
|---|---|---|---|
| Dr. Bander | bander@test.com | Orthopedic surgeon | 4 |
| Dr. Sarah Lee | lee@test.com | Radiologist | 3 |

To try it, log in as Dr. Bander and open Virat Kohli's knee case. Hover the orange pin, then move the Explode slider.

To test the access rule, stay logged in as Dr. Bander and go to `/cases/4`. That case belongs to Dr. Lee, so you will see "Case not found".

## Tests

Run the tests with:

```bash
cd backend
python -m pytest -v
```

There are 23 tests. The main one is `test_other_doctors_case`, which checks that a doctor can't open another doctor's case. Markers, notes, status and history have the same check.

The tests use their own database, so your demo data stays safe. GitHub runs them on every pull request, and also checks that the frontend builds.

## Design choices

Every request for a single case goes through one function, `get_own_case`, which checks that the case belongs to the logged in doctor. For someone else's case it returns 404, so the API doesn't even reveal that the case exists.

I built the knee and shoulder from simple shapes, with each bone and implant piece as its own object. That's what makes hiding, fading and exploding the parts possible. The skull is the free "Scattering Skull" model from the [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets) (CC0), and since it's one solid piece it can't be exploded.

A marker is saved with its position and the part it sits on, so it moves with that part when the model is exploded. Before it's saved, a small box asks how serious it is, which also stops a stray click from adding one.

History rows are only ever added. There's no way to edit or delete one, like an audit log.

Passwords are hashed with Argon2 and login uses a JWT. All patients are made up. The names are famous sports players, but the ages, IDs, conditions and notes are invented.

## AI use

I used Claude Code as an assistant throughout the project. I used it to study the medical side: how knee and shoulder replacements and the skull look, what each part is called and what it does, so I could build the models and name the parts correctly. It also helped write and review some of the code for these 3D models. I also used it to talk through ideas while planning and to help debug problems.

## What I'd add next

- Tools to measure distances and to cut through the model
- AI that points out a likely problem, like a loose implant, for the doctor to confirm
- Patient records from the hospital (FHIR) and real scans (DICOM) instead of demo data
- Hospital login (SSO) with two-factor sign in
- Permissions based on role
- Postgres and frontend tests
- Docker and Kubernetes in the cloud, with automatic deploys and monitoring
