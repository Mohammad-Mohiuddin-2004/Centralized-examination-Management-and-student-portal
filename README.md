# Centralized Examination Management and Student Portal

> **An MCA 3rd-Semester Minor Project Developed for REVA University, Bengaluru, Karnataka**  
> **Author / Student:** MCA 3rd-Semester Candidate  
> **Institution:** REVA University, Rukmini Knowledge Park, Kattigenahalli, Yelahanka, Bengaluru - 560064  
> **Department:** School of Computer Science and Applications  

---

## 1. Project Title
**Centralized Examination Management and Student Portal (REVA Exam Portal)**

---

## 2. Project Description
The **Centralized Examination Management and Student Portal** is a production-grade, full-stack web application engineered specifically for **REVA University**. The system centralizes and automates the entire examination workflow—from managing academic blocks, examination halls, room bench capacities, and timetables to executing an intelligent **Automatic Seat Allotment Algorithm** in Python.

It provides role-based authentication and interfaces for two distinct user types:
1. **Examination Department (Admin/Examiner):** Maintains student master records, configures exam blocks (e.g., SVB Block) and rooms (e.g., Rooms 420–423), schedules examinations, triggers the automated seat allotment algorithm, handles manual seat adjustments/swaps, and exports master Excel/CSV reports and printable room door charts.
2. **Students:** Securely log in using their University Student Registration Number (SRN) and password to view their personal examination timetable, access their official **REVA Examination Seating Pass**, and download/print their hall ticket. Students have strictly read-only access with zero capability to alter examination records.

---

## 3. Problem Statement
In traditional manual or fragmented university systems:
- Examination seating allocations are done manually using spreadsheets or physical charts, which is labor-intensive, error-prone, and slow.
- High risk of double-allocating a seat to two students or placing a student in a non-existent bench.
- Handling seat collisions during simultaneous exam sessions on the same date/timing is complex.
- Students crowd notice boards on the morning of examinations to locate their allotted room and bench, causing congestion and delays.
- Lack of role-based security allows unauthorized access or accidental tampering with examination records.

---

## 4. Project Objectives
1. **Centralize Examination Administration:** Provide a single dashboard for managing examinees, venues, bench capacities, and timetable schedules.
2. **Automated Conflict-Free Seat Allotment:** Implement an intelligent algorithm in Python that computes room capacity, identifies vacant benches, and assigns unique, non-overlapping seats (`Bench N: Seat A / Seat B`).
3. **Role-Based Access Control (RBAC):** Strictly isolate administrative operations from student access via cryptographic JWT authentication.
4. **Instant Student Access:** Empower students to check their exam hall and bench assignments from anywhere on desktop, tablet, or mobile.
5. **Noticeboard & Audit Exports:** Enable generation of room door charts (printable for door displays) and downloadable Excel reports for invigilators.

---

## 5. Key Features

### A. Authentication & Security
- **Role-Based Login:** Dedicated workflows for Administrators and Students.
- **Strictly No Self-Registration:** Students cannot self-register; student credentials and SRNs are provisioned exclusively by the university examination cell.
- **Cryptographic Password Security:** PBKDF2-HMAC-SHA256 with 100,000 hashing rounds and cryptographically secure salts.
- **Stateless JWT Tokens:** JSON Web Tokens signed with secret keys and role claims (`admin` vs `student`).
- **Protected Routes:** Both backend APIs and React frontend routes are guarded against privilege escalation.

### B. Admin Dashboard & Analytics
- Executive statistics: Total Students, Total Blocks, Total Rooms, Total Benches, System Capacity, Active Timetables, Allotted Seats, and Remaining Vacant Seats.
- Live room capacity visualization with occupancy bars.
- Real-time exam status badges indicating whether seating allocation is completed.

### C. Student Account Management
- Create individual student accounts with SRN, Name, Email, Course, Department, Semester, and temporary password.
- Search students in real-time by SRN or Name.
- Filter students by Course (e.g., MCA) and Semester (e.g., 3).
- Edit student profiles or deactivate accounts.
- **Bulk Upload:** Upload batch student lists via CSV or Excel (`.xlsx`) with downloadable sample templates and validation reporting.

### D. Examination Block & Venue Configuration
- Pre-configured with sample REVA University venue: **SVB Block** (Sir M. Visvesvaraya Block) with **Rooms 420, 421, 422, and 423**.
- Configurable bench counts (default: 20 benches per room).
- Configurable students-per-bench setting (default: 2 students per bench, Seat A and Seat B; 40 students per room; total 160 capacity).
- Fully editable: Add new blocks, rename rooms, adjust bench numbers, or deactivate rooms under maintenance.

### E. Examination Timetable Management
- Schedule semester examinations: Course, Semester, Subject Name, Subject Code, Date, Session (Morning/Afternoon), Start Time, and End Time.
- Edit and delete timetable records.
- Bulk import timetables via CSV or Excel.

### F. Automatic Seat Allotment Engine (Core Star Feature)
- Select an examination paper and eligible examination rooms.
- The Python engine queries eligible active students matching the course and semester.
- Computes room capacity and checks for simultaneous exam sessions running on the same date/session to prevent double-booking.
- Allocates students sequentially across rooms and benches (`Bench 1: Seat A, Seat B; Bench 2: Seat A, Seat B...`).
- Guarantees strict database unique constraints (`uq_exam_student_seat` and `uq_exam_room_bench_seat`).
- Confirms execution with detailed statistics: Total Students, Successfully Allotted, Unallocated Students, Rooms Used, Remaining Capacity, and Room-by-room breakdown.
- Safe regeneration: Requires explicit confirmation before overwriting previously confirmed allotments.

### G. Seat Allotment Management & Reporting
- Search allotment records by SRN or examinee name.
- Filter by examination paper and venue room.
- **Manual Seat Swap/Move:** Allows examiners to manually move a student to another bench or swap seats between two students.
- **Excel (.xlsx) Export:** One-click download of the complete seat allotment roster.
- **CSV Export:** Machine-readable tabular export.
- **Printable Room Door Chart:** Generates an official invigilation door chart listing bench-by-bench seat assignments for pasting outside exam halls.

### H. Student Portal
- Personalized welcome banner showing Student Name, SRN, Course, Semester, and Department.
- **My Examination Timetable:** Displays only the examinations applicable to the student's enrolled course and semester.
- **My Seat Allotment Card:** Visually clear, official-styled **REVA University Examination Seating Pass** displaying the Subject Code, Date, Block Name, Room Number, Bench Number, and Seat Position (A or B).
- **One-Click Print / PDF:** Built-in print styling for generating hardcopy hall tickets and seating passes.

---

## 6. Technologies Used

### Frontend
| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **React.js** | 19.x | Component-based dynamic user interface |
| **Vite** | 6.x | Fast build tool and development server |
| **Tailwind CSS** | 3.4.x | Utility-first responsive styling with REVA color palette |
| **React Router DOM** | 7.x | Client-side routing with role-based navigation guards |
| **Axios** | 1.x | Promise-based HTTP client with JWT interceptors |
| **Lucide React** | Latest | University and administrative UI iconography |

### Backend
| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **Python** | 3.10+ (Tested on 3.14) | Core programming language |
| **FastAPI** | 0.110+ | High-performance asynchronous REST API framework |
| **SQLAlchemy** | 2.0+ | Object Relational Mapping (ORM) and schema modeling |
| **Pydantic** | 2.0+ | Data validation and JSON serialization |
| **PyJWT** | 2.8+ | Secure JSON Web Token creation and verification |
| **Pandas & OpenPyXL** | Latest | Excel and CSV parsing, processing, and generation |
| **ReportLab** | 4.1+ | PDF generation utilities |
| **Uvicorn** | 0.28+ | Lightning-fast ASGI production server |

### Database
- **SQLite 3** (Default for development & viva demo)
- Architecture is 100% compliant with standard SQL and can switch to **MySQL** or **PostgreSQL** by altering `DATABASE_URL` in `backend/app/core/config.py`.

---

## 7. System Requirements

### Hardware Requirements
- **Processor:** Intel Core i3 / AMD Ryzen 3 or higher.
- **RAM:** 4 GB minimum (8 GB recommended).
- **Disk Space:** 500 MB free space.
- **Operating System:** Windows 10/11, macOS, or Linux.

### Software Requirements
- **Python:** 3.10, 3.11, 3.12, 3.13, or 3.14 installed (`python --version`).
- **Node.js:** v18, v20, v22, or v24 installed (`node --version`).
- **Web Browser:** Google Chrome, Microsoft Edge, Mozilla Firefox, or Safari.

---

## 8. Complete Folder Structure

```text
centralized-examination-management/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py              # Application settings, JWT keys & paths
│   │   │   └── security.py            # PBKDF2 password hashing & JWT handling
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── models.py              # SQLAlchemy database models & constraints
│   │   ├── schemas/
│   │   │   └── schemas.py             # Pydantic schemas for request & response
│   │   ├── services/
│   │   │   ├── allotment_engine.py    # Python Automatic Seat Allotment Algorithm
│   │   │   └── bulk_upload.py         # CSV & Excel bulk data processing
│   │   ├── routers/
│   │   │   ├── auth.py                # Login, token validation, user profile
│   │   │   ├── students.py            # Student CRUD and bulk upload
│   │   │   ├── blocks.py              # Blocks and Rooms management
│   │   │   ├── exams.py               # Timetable CRUD and student personal view
│   │   │   ├── allotments.py          # Auto allotment trigger, export, door chart
│   │   │   └── analytics.py           # Dashboard overview metrics
│   │   ├── database.py                # Database engine & sessionmaker
│   │   └── main.py                    # FastAPI application initialization & CORS
│   ├── create_admin.py                # Standalone script to create admin account
│   ├── seed_data.py                   # Populates REVA SVB Block, rooms, students & exams
│   ├── test_backend.py                # Automated 10-point test suite
│   ├── run.py                         # Backend launcher helper
│   └── requirements.txt               # Python package dependencies
│
├── frontend/
│   ├── src/
│   │   ├── assets/                    # Campus images and logo assets
│   │   ├── components/
│   │   │   ├── Modal.jsx              # Reusable modal dialog
│   │   │   ├── Navbar.jsx             # Top bar with REVA branding and profile
│   │   │   ├── ProtectedRoute.jsx     # Role-based route guard
│   │   │   ├── RevaLogo.jsx           # SVG crest and university logo component
│   │   │   ├── Sidebar.jsx            # Admin sidebar navigation
│   │   │   └── StatCard.jsx           # Reusable metric card
│   │   ├── context/
│   │   │   └── AuthContext.jsx        # Authentication provider & login state
│   │   ├── layouts/
│   │   │   ├── AdminLayout.jsx        # Admin dashboard shell
│   │   │   └── StudentLayout.jsx      # Student portal shell
│   │   ├── pages/
│   │   │   ├── Login.jsx              # REVA themed dual login (Admin/Student)
│   │   │   ├── NotFound.jsx           # 404 error page
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx        # Analytics, capacity & recent exams
│   │   │   │   ├── StudentManagement.jsx     # Student accounts & bulk upload
│   │   │   │   ├── BlockManagement.jsx       # Blocks, rooms, benches, capacity
│   │   │   │   ├── TimetableManagement.jsx   # Examination timetable schedules
│   │   │   │   ├── AutomaticSeatAllotment.jsx # Seat Allotment Generator
│   │   │   │   └── SeatAllotmentViewer.jsx   # Seat records, swaps, exports, door chart
│   │   │   └── student/
│   │   │       └── StudentDashboard.jsx      # Timetable, seating pass & print
│   │   ├── services/
│   │   │   └── api.js                 # Axios API endpoints & interceptors
│   │   ├── App.jsx                    # Routing configuration
│   │   ├── index.css                  # Tailwind styles and print media rules
│   │   └── main.jsx                   # React root mount
│   ├── tailwind.config.js             # REVA color palette configuration
│   ├── postcss.config.js              # PostCSS configuration
│   ├── package.json                   # Frontend dependencies
│   └── .env                           # Frontend environment configuration
│
├── uploads/                           # Temporary storage for bulk uploaded files
├── start_backend.py                   # One-click script to run backend server
├── .gitignore                         # Git ignore rules
└── README.md                          # Comprehensive project documentation
```

---

## 9. Database Design & Entity Relationship

The database is fully normalized in 3NF (Third Normal Form) with foreign key relationships, cascade deletes, and composite unique constraints.

```mermaid
erDiagram
    USERS ||--o| STUDENTS : "owns profile"
    EXAMINATION_BLOCKS ||--o{ ROOMS : "contains"
    EXAMINATIONS ||--o{ SEAT_ALLOTMENTS : "has"
    STUDENTS ||--o{ SEAT_ALLOTMENTS : "is assigned"
    ROOMS ||--o{ SEAT_ALLOTMENTS : "accommodates"

    USERS {
        int id PK
        string username UK "Admin username or Student SRN"
        string password_hash
        string role "admin or student"
        boolean is_active
        datetime created_at
    }

    STUDENTS {
        int id PK
        int user_id FK, UK
        string srn UK "e.g. R23MCA001"
        string name
        string email
        string course "e.g. MCA"
        string department
        int semester
        boolean is_active
        datetime created_at
    }

    EXAMINATION_BLOCKS {
        int id PK
        string name UK "e.g. SVB Block"
        string description
        datetime created_at
    }

    ROOMS {
        int id PK
        int block_id FK
        string room_number "e.g. 420"
        int total_benches "default 20"
        int students_per_bench "default 2"
        int capacity "benches * per_bench"
        boolean is_active
        datetime created_at
    }

    EXAMINATIONS {
        int id PK
        string name "Exam title"
        string course "e.g. MCA"
        int semester "e.g. 3"
        string subject_name "e.g. Database Management Systems"
        string subject_code "e.g. 23MCA301"
        string exam_date "YYYY-MM-DD"
        string start_time "09:30 AM"
        string end_time "12:30 PM"
        string session "Morning/Afternoon"
        boolean is_published
        datetime created_at
    }

    SEAT_ALLOTMENTS {
        int id PK
        int exam_id FK
        int student_id FK
        int room_id FK
        int bench_number "1 to total_benches"
        string seat_position "A or B"
        datetime created_at
    }
```

### Critical Database Integrity Constraints
1. **Unique Student Seating Constraint (`uq_exam_student_seat`):**  
   Ensures that a student can never have more than one seat assigned for the same examination paper.
2. **Unique Physical Bench Seat Constraint (`uq_exam_room_bench_seat`):**  
   Guarantees that no two students can ever be assigned to the identical Bench and Seat Position in a given room during the same examination.

---

## 10. Installation Instructions (Windows PowerShell)

Follow these step-by-step commands to set up the project on your Windows laptop.

### Step 1: Open PowerShell in the Project Directory
```powershell
cd "d:\Centralized Examination Management and Student Portal"
```

### Step 2: Install Python Backend Dependencies
```powershell
python -m pip install -r backend\requirements.txt
```

### Step 3: Install React Frontend Dependencies
```powershell
cd frontend
npm install
cd ..
```

---

## 11. How to Initialize and Seed Sample Data

Run the pre-configured seed script to automatically initialize the database with:
- Default Admin account
- **SVB Block** with **Rooms 420, 421, 422, and 423** (40 seats each = 160 seats total)
- **40 Sample MCA 3rd-Semester Students** (`R23MCA001` through `R23MCA040`)
- **4 Examination Timetables** for MCA 3rd Semester
- Initial automatic seat allotment for the first examination

```powershell
python backend\seed_data.py
```

---

## 12. How to Run the Application

### Option A: 1-Click Launch (Easiest - Recommended)
Simply double-click:
📁 **`START_PORTAL.bat`**

This will automatically:
1. Start the Python FastAPI backend server on port `8000`.
2. Start the React Vite frontend server on port `5173`.
3. Wait 4 seconds and launch your default web browser directly to **`http://localhost:5173`**.

To stop all servers when you are finished, double-click:  
🛑 **`STOP_PORTAL.bat`**

---

### Option B: Manual Command Line Launch
You can also run both servers manually in two separate PowerShell terminal windows:

#### Terminal 1: Run the Backend Server
```powershell
cd "d:\Centralized Examination Management and Student Portal"
python start_backend.py
```
*The backend API will start at:* **`http://localhost:8000`**  
*Interactive Swagger API documentation is available at:* **`http://localhost:8000/docs`**

---

### Terminal 2: Run the Frontend Application
```powershell
cd "d:\Centralized Examination Management and Student Portal\frontend"
npm run dev
```
*The React frontend will launch at:* **`http://localhost:5173`**

---

## 13. How to Create Administrative Accounts

You can create or update any administrator account using the dedicated script:
```powershell
python backend\create_admin.py --username admin --password yourpassword123
```

---

## 14. How Automatic Seat Allotment Works (Viva Guide)

During your MCA project viva, examiners frequently ask how the seat allotment algorithm operates. Here is the exact technical explanation:

### The Algorithm Workflow
1. **Input Phase:** The admin selects an `exam_id` and a list of venue `room_ids`.
2. **Collision Check:** The engine inspects whether allotments already exist for this exam. If found and `force_regenerate=False`, it halts and requests confirmation before overwriting.
3. **Student Retrieval:** Queries all active students registered for the exam's `course` and `semester`, ordered deterministically by their `srn` ascending:
   $$\text{EligibleStudents} = \{s \in \text{Students} \mid s.\text{course} = \text{exam}.\text{course} \land s.\text{semester} = \text{exam}.\text{semester} \land s.\text{is\_active} = \text{True}\}$$
4. **Room Capacity Mapping:** Rooms are sorted by block and room number. Each room has a known bench capacity:
   $$\text{RoomCapacity}_i = \text{total\_benches}_i \times \text{students\_per\_bench}_i$$
   $$\text{TotalCapacity} = \sum_{i=1}^{m} \text{RoomCapacity}_i$$
5. **Simultaneous Exam Conflict Detection:** If another exam is scheduled on the exact same date and session, any seats already allotted in those rooms are marked as occupied and bypassed.
6. **Sequential Placement:**
   - Iterate room by room ($1$ to $m$).
   - Within each room, iterate bench by bench ($1$ to $\text{total\_benches}$).
   - Within each bench, iterate seat position $A$ (Left) then $B$ (Right).
   - Assign the next student from the eligible pool.
   - Halt when either all students are allocated or all bench seats are exhausted.
7. **Capacity Deficit Handling:** If $\text{TotalStudents} > \text{TotalCapacity}$, the algorithm seats up to capacity and flags an exact deficit warning (`Unallocated Students = Total - Capacity`).
8. **Commit & Summary:** Allocations are committed atomically to the database, and an analytics breakdown is returned to the UI.

---

## 15. Sample Login Credentials for Demonstration

For easy demonstration during viva evaluation, convenient 1-click fill buttons are embedded on the login page:

### 1. Administrator Login
- **Portal URL:** `http://localhost:5173/login`
- **Role Tab:** Admin / Examiner
- **Username:** `admin`
- **Password:** `admin123`
- **Capabilities:** Full management of students, blocks, rooms, timetables, and automatic seat allotments.

### 2. Student Login (Sample Examinee 1)
- **Portal URL:** `http://localhost:5173/login`
- **Role Tab:** Student Portal
- **SRN:** `R23MCA001`
- **Password:** `password123`
- **Allocated Seat:** SVB Block, Room 420, Bench 1, Seat A

### 3. Student Login (Sample Examinee 2)
- **SRN:** `R23MCA002`
- **Password:** `password123`
- **Allocated Seat:** SVB Block, Room 420, Bench 1, Seat B

*(Note: Any SRN between `R23MCA001` and `R23MCA040` can be used with password `password123`).*

---

## 16. REST API Overview

All backend endpoints are prefixed with `/api` and return standardized JSON responses:

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticates admin or student; returns JWT token |
| `GET` | `/api/auth/me` | Authenticated | Retrieves current user profile |
| `GET` | `/api/analytics/overview` | Admin | Aggregate statistics for admin dashboard |
| `GET` | `/api/students/` | Admin | Lists students with search & filter |
| `POST` | `/api/students/` | Admin | Creates a single student and user account |
| `PUT` | `/api/students/{id}` | Admin | Updates student details or deactivates account |
| `DELETE` | `/api/students/{id}` | Admin | Deletes student and user login |
| `POST` | `/api/students/bulk-upload` | Admin | Uploads batch students via CSV/Excel |
| `GET` | `/api/blocks/` | Admin | Lists examination blocks with capacity |
| `POST` | `/api/blocks/` | Admin | Adds a new examination block |
| `GET` | `/api/rooms/` | Admin | Lists rooms with bench configurations |
| `POST` | `/api/rooms/` | Admin | Adds a room inside a block |
| `PUT` | `/api/rooms/{id}` | Admin | Updates room bench count or status |
| `GET` | `/api/exams/` | Authenticated | Lists examination timetables |
| `GET` | `/api/exams/my-timetable` | Student | Timetable tailored to logged-in student's course/sem |
| `POST` | `/api/exams/` | Admin | Creates a new examination schedule |
| `POST` | `/api/allotments/generate` | Admin | **Executes automatic seat allotment algorithm** |
| `GET` | `/api/allotments/` | Admin | Lists all allotted student seats |
| `GET` | `/api/allotments/my-allotment` | Student | **Securely retrieves personal seat allotment** |
| `PUT` | `/api/allotments/manual-change` | Admin | Manually moves or swaps a student's seat |
| `GET` | `/api/allotments/export` | Admin | Downloads seat allotment report (.xlsx / .csv) |
| `GET` | `/api/allotments/room-sheet/{exam_id}/{room_id}` | Admin | Generates printable room door chart |

---

## 17. Customizing University Branding & Campus Images

To insert real REVA University campus photographs or an official PNG logo:
1. **University Logo:** Save your high-resolution PNG image as `frontend/src/assets/reva_logo.png`.
2. **Campus Photo:** Save a photograph of the REVA campus as `frontend/src/assets/reva_campus.jpg`.
3. The component `frontend/src/components/RevaLogo.jsx` is pre-coded to render an SVG crest by default and can switch to image assets cleanly.

---

## 18. Automated Test Suite

A comprehensive test suite verifying all 10 core requirements is included in `backend/test_backend.py`:
- Root & health check
- Admin login & JWT verification
- Student login & JWT verification
- Role-based authorization enforcement (Students blocked with 403 Forbidden on admin APIs)
- Dashboard analytics aggregation
- Student personal timetable filtering
- Student personal seat allotment verification
- Automatic seat allotment execution
- Allotment overwrite confirmation warning
- Safe seat swapping with database unique constraints

To run the test suite:
```powershell
python backend\test_backend.py
```

---

## 19. Future Enhancements
1. **SMS & Email Notifications:** Automated dispatch of room and bench assignments to student mobile numbers prior to examination day.
2. **Barcode / QR Code Verification:** Integration of dynamic QR codes on seating passes scanned by invigilators at the exam hall door.
3. **Faculty Invigilation Roster:** Automatic allocation of faculty members to examination rooms.
4. **MySQL Production Setup:** Simple switch of the connection string to a remote AWS RDS / MySQL server.

---

## 20. Conclusion
The **Centralized Examination Management and Student Portal** successfully solves the logistical challenges of higher education examination administration. Developed using **Python FastAPI, React.js, Tailwind CSS, and SQLAlchemy**, it demonstrates modern software architecture, database normalization, cryptographic security, and algorithmic automation. It stands as a complete, professional minor project suitable for MCA academic evaluation at **REVA University, Bengaluru**.
