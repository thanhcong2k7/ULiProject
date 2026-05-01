# ULi-chan! 🎓

ULi-chan is an interactive, web-based AI companion tailored specifically for students of ULIS (University of Languages and International Studies - VNUHN). Powered by the Google Gemini API, ULi-chan features a dynamic Live2D avatar, voice responses, and the distinct, relatable personality of a ULIS student who loves food, hunts for training points (ĐRL), and constantly runs from deadlines.

## ✨ Features

- **Interactive AI Chat:** Engage in natural conversations powered by `gemini-2.5-flash`. ULi-chan is programmed with a custom system prompt to act as your ULIS companion.
- **Live2D Integration:** A fully animated Live2D avatar using PIXI.js and Cubism SDK. ULi-chan changes expressions based on the context of the conversation (e.g., crying about deadlines, getting shy, or panicking).
- **Text-to-Speech (TTS):** Hears ULi-chan's voice! The backend utilizes `gemini-2.5-flash-preview-tts` to generate warm, friendly, anime-style voice responses.
- **Student Utilities:** Built-in tools tailored for student life, including:
  - **Schedule Management:** Integrated with FullCalendar to help keep track of classes and events.
  - **Notes:** A quick note-taking system.
- **Session Management:** Keeps track of chat history across your session.

## 🛠️ Technologies Used

- **Frontend:**
  - HTML5, CSS3, Vanilla JavaScript
  - [PIXI.js](https://pixijs.com/) & [Pixi Live2D Display](https://github.com/guansss/pixi-live2d-display)
  - [Live2D Cubism Core](https://www.live2d.com/)
  - [FullCalendar](https://fullcalendar.io/)
  - [Marked.js](https://marked.js.org/) (for rendering Markdown in chat)
- **Backend:**
  - PHP (for interacting with the Gemini API securely)
- **AI & Models:**
  - Google Gemini API (`gemini-2.5-flash` for text, `gemini-2.5-flash-preview-tts` for voice)

## 🚀 Setup & Installation

To run this project locally, you will need a web server with PHP support (like XAMPP, WAMP, or a simple PHP built-in server).

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd ULiProject
   ```

2. **Configure Environment Variables:**
   The PHP backend requires a Gemini API key. Set the following environment variable on your server/system:
   - `GEMINI_API_KEY`: Your Google Gemini API Key.
   - *(Optional)* `GEMINI_MODEL`: The model to use (defaults to `gemini-2.5-flash`).

   *Alternatively, if you are testing locally without env variables, you can temporarily hardcode the key in `api/chat.php` (Not recommended for production).*

3. **Start the Server:**
   Using PHP's built-in server:
   ```bash
   php -S localhost:8000
   ```

4. **Access the App:**
   Open your browser and navigate to `http://localhost:8000`.

## 📂 Project Structure

- `/api/` - Contains the `chat.php` backend script that communicates with Gemini.
- `/assets/` - Images, favicons, and loading GIFs.
- `/components/` - Reusable UI components or Live2D models (implied).
- `/css/` - Stylesheets.
- `/js/` - Frontend logic (Chatbox, Live2D setup, Schedule, Utilities).
- `index.html` - The main entry point of the application.

## 👤 Persona (Lore)

ULi is not just an AI; she's a ULISer! 
- **Loves:** "Nem nướng cổng sắt" (Grilled pork skewers at the iron gate), hunting for training points (Điểm rèn luyện).
- **Fears:** Deadlines, failing courses, missing event slots.
- **Vibe:** Gen Z, energetic but sleep-deprived, friendly, and always ready to complain about schoolwork with you.

---
*Created by [Etheriaa](https://thanhcong2k7.auroramusicvietnam.net/)*
