# SadaqahLink - Real-Time Donation Monitoring App

**🔗 Live Demo:** [https://sadaqahlink.web.app](https://sadaqahlink.web.app)

SadaqahLink is a modern, responsive web application designed to help mosques, non-profits, and community centers monitor donations in real-time. Built with Next.js and Firebase, it provides a comprehensive dashboard to track, analyze, and report on funds collected through physical donation boxes.

![SadaqahLink Dashboard](./docs/DashboardPage.jpeg)


---

## ✨ Key Features

- **Real-Time Dashboard**: Get an instant overview of total donations, with cards showing all-time, monthly, and daily collections.
- **Live Transaction Feed**: See donations appear on the dashboard and transaction lists the moment they are recorded in the database.
- **Statistical Analysis**: An interactive statistics page with charts to visualize donation trends over custom date ranges (daily, monthly, or yearly views).
- **Detailed Reporting**: Generate, filter, and print comprehensive donation reports for specific periods.
- **User Management (Admin-only)**: A secure admin panel to register, view, edit, and delete user accounts with different roles (e.g., Admin, AJK).
- **Device Management**: A dedicated interface to guide users through the process of connecting and configuring physical donation box hardware.
- **Multi-Language Support**: Fully internationalized (i18n) interface supporting both **English** and **Bahasa Melayu**.
- **Responsive Design**: A seamless and intuitive user experience on both desktop browsers and mobile devices.
- **Secure Authentication**: User login is managed securely through Firebase Authentication, with password reset functionality.

---

## 📸 Application Screenshots

| Login & Authentication | Statistics & Analytics |
| :---: | :---: |
| ![Login Page](./docs/LoginPage.jpeg) | ![Statistics Page](./docs/StatisticPage.jpeg) |
| **Transaction History** | **User Management** |
| ![Transaction Page](./docs/TransactionPage.jpeg) | ![Users Manage Page](./docs/UsersManagePage.jpeg) |
| **Reports** | **Donation Box Setup** |
| ![Report Page](./docs/ReportPage.jpeg) | ![Donation Box Page](./docs/DonationBoxPage.jpeg) |
| **Settings** | |
| ![Setting Page](./docs/SettingPage.jpeg) | |

---

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router, Server Components)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Backend & Database**: [Firebase](https://firebase.google.com/) (Realtime Database, Firebase Authentication)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Charting**: [Recharts](https://recharts.org/)
- **UI State & Hooks**: React Hooks, Context API
- **Form Management**: [React Hook Form](https://react-hook-form.com/) with [Zod](https://zod.dev/) for validation

---

## 🚀 Getting Started

Follow these instructions to get a local copy of the project up and running.

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- `npm`, `yarn`, or `pnpm`

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/SadaqahLinkWebApp.git
cd SadaqahLinkWebApp
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Firebase

1.  Create a new project on the [Firebase Console](https://console.firebase.google.com/).
2.  In your project, create a new **Web App**.
3.  Copy the `firebaseConfig` object provided.
4.  Open the `src/lib/firebase.ts` file in this project.
5.  Replace the existing `firebaseConfig` object with the one from your Firebase project.
6.  Enable **Firebase Authentication** (with Email/Password provider) and the **Realtime Database** in your Firebase project console.

### 4. Run the Development Server

Once your Firebase configuration is in place, you can start the development server.

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) in your browser to see the application.

---

## 👥 User Roles & Database Structure

### User Authentication
- Users are managed via Firebase Authentication.
- User profile details (name, role, etc.) are stored in the Realtime Database under the `/users/{uid}` path.
- The first user can be created directly in the Firebase Authentication console. To assign an 'admin' role, you must manually edit the corresponding entry in the Realtime Database:
  ```
  json
  {
  "users": {
     "YOUR_FIRST_USER_UID": {
        "email": "admin@example.com",
        "fullname": "Admin User",
        "name": "Admin",
        "role": "Admin"
        }
     }
  }
  ```

### Donation Data
- All transactions are stored in the Realtime Database under the `/transactions` path.
- A sample transaction object looks like this:
  ```
  json
  {
        "-NqU....": {
        "note": "RM10",
        "timestamp": 171234567890,
        "value": 1000
     }
  }
  ```
  - `value` is stored in cents.
  - `timestamp` is a standard Unix timestamp.
