# Asset Management System

Production-ready full-stack Asset Management System with role-based access control, approval flows, stock movement transactions, audit logging, notifications, dashboard charts, and CSV export.

## Tech Stack
- Frontend: React (Vite), React Router, Axios, Zustand, TailwindCSS, Chart.js
- Backend: Node.js, Express, Sequelize, MySQL (InnoDB), JWT, bcrypt, Joi, json2csv

## Project Structure
- `backend/src/config` environment and database config
- `backend/src/models` Sequelize models + associations
- `backend/src/routes` API routes
- `backend/src/controllers` request handlers
- `backend/src/services` business logic
- `backend/src/middlewares` auth/permission/error handling
- `backend/sql/schema.sql` full MySQL schema
- `backend/sql/seed.sql` SQL seed data
- `backend/src/seeders/seed.js` JS seeder
- `backend/examples/api.http` API request examples
- `frontend/src` React app

## Setup
1. Create MySQL database and tables:
   - Run [`backend/sql/schema.sql`](/C:/Users/eddyw/Documents/Playground/backend/sql/schema.sql)
2. Configure env files:
   - Copy [`backend/.env.example`](/C:/Users/eddyw/Documents/Playground/backend/.env.example) to `backend/.env`
   - Copy [`frontend/.env.example`](/C:/Users/eddyw/Documents/Playground/frontend/.env.example) to `frontend/.env`
3. Install dependencies:
   - `npm install`
4. Seed data:
   - Option A (SQL): run [`backend/sql/seed.sql`](/C:/Users/eddyw/Documents/Playground/backend/sql/seed.sql)
   - Option B (Node): `npm --workspace backend run seed`
5. Run apps:
   - `npm run dev`

## Default Accounts
- Admin: `admin@assets.local` / `Password123!`
- Head: `head@assets.local` / `Password123!`
- Operator A: `operator.a@assets.local` / `Password123!`
- Operator B: `operator.b@assets.local` / `Password123!`

## Key Business Rules Implemented
- Database-driven roles and permissions (backend enforcement + frontend menu filtering)
- Login blocked for inactive users with required 403 message
- Goods/location inactivity blocked when active movement exists
- Movement validations:
  - active goods/location only
  - origin != destination
  - quantity > 0
  - no duplicate goods in one request
  - origin stock must exist and stay >= 0
- Duplicate movement prevention for identical active requests
- Movement approval flow:
  - `PENDING_HEAD_APPROVAL`
  - `PENDING_DESTINATION_APPROVAL`
  - `APPROVED_READY_FOR_FINALIZATION`
  - `COMPLETED`
- Destination operator approval rule (`user.location_id == movement.destination_location_id`)
- Rejection flow with mandatory reason
- Finalization transaction with stock locks and negative stock prevention
- Movement notifications endpoint and badge count
- Dashboard charts + filter-ready endpoints + CSV exports
- Audit log for CRUD, approvals, rejections, stock changes, finalization, status changes, CSV exports
- Composite unique stock index (`goods_id`, `location_id`)

## API Examples
See [`backend/examples/api.http`](/C:/Users/eddyw/Documents/Playground/backend/examples/api.http).

## Important Note
Node.js runtime is not available in this execution environment, so dependency install and runtime verification were not executed here.
