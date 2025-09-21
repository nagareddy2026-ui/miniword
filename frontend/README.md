# MiniWord Frontend

MiniWord Frontend is built with **React**, **TypeScript**, and **React Quill** for document editing.

---

## Features

* WYSIWYG Editor using React Quill
* Document CRUD integration with backend
* Upload PDF, DOCX, TXT files
* Translation with selectable Indic languages
* Auto-save every 10 seconds
* Export as `.docx`
* User-friendly notifications with `react-hot-toast`
* Disables editing during translation

---

## Tech Stack

* React 18
* TypeScript
* React Router DOM
* React Quill
* Docx
* File-Saver
* Lucide React (icons)
* Framer Motion
* React Hot Toast

---

## Prerequisites

* Node.js (v18+ recommended)
* npm (comes with Node.js) or yarn
* Access to the **backend API** of MiniWord

### Install Node.js

**Mac / Linux:**

```bash
# Using Homebrew (Mac)
brew install node

# Verify versions
node -v
npm -v
```

**Windows:**

1. Download Node.js LTS from [https://nodejs.org](https://nodejs.org)
2. Install and verify in PowerShell:

```powershell
node -v
npm -v
```

---

## Setup Instructions

### 1. Clone Repository

```bash
git clone <repo_url>
cd miniword/frontend
```

### 2. Install Dependencies

```bash
# Clean previous installs (optional)
rm -rf node_modules package-lock.json  # Mac/Linux
rd /s /q node_modules                  # Windows PowerShell
del package-lock.json

# Install
npm install --legacy-peer-deps
```

### 3. Environment Variables

Create a `.env` file in the root of the project:

```env
REACT_APP_API_URL=http://127.0.0.1:8000
```

* `REACT_APP_API_URL` – URL where backend API is running
* Make sure backend server is running

---

### 4. Run Frontend

```bash
npm run dev
```

* Open in browser: [http://localhost:3000](http://localhost:3000)

---

## Notes

* Editor disables editing during translation
* Languages dropdown supports Indic languages: Hindi, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam, Punjabi, Gujarati, Odia, English
* Translation integrates with backend Hugging Face model
* Auto-save saves every 10 seconds if there are changes
* Supports export to Word documents (.docx)

---

## Troubleshooting

* **Editor not loading** – Ensure `react-quill` CSS is imported
* **Translation fails** – Check backend URL and API keys
* **Dependencies issues** – Delete `node_modules` and `package-lock.json`, then reinstall with \`--legacy-p
