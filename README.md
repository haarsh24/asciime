```
    _   ___  ___ ___ ___   __  __ ___ 
   /_\ / __|/ __|_ _|_ _| |  \/  | __|
  / _ \\__ \ (__ | | | |  | |\/| | _| 
 /_/ \_\___/\___|___|___| |_|  |_|___|
                                      
  [ CYBERPUNK LIVE TERMINAL ASCII ENGINE ]
```

# ASCII ME // Real-Time Cyberpunk Live Terminal Engine

> *"Why settle for boring 4K high-definition pixels when you can look like an 80s rogue mainframe hacker straight out of Neo-Tokyo?"*

**ASCII ME** is an ultra-fast, client-side, browser-native cyberpunk ASCII art engine that transforms your live camera feed into crisp, high-definition monospaced text graphics in real-time. Zero backend latency. Zero server tracking. Pure HTML5 Canvas matrix magic.

---

## SYSTEM ARCHITECTURE & PREVIEW

```
+-------------------------------------------------------------+
|  ASCII ME  [LIVE MATRIX]          [CAPTURE]  [RECORD] [SYS] |
|                                                             |
|   . ' ` ^ " , : ; I l ! i > < ~ + _ - ? ] [ } { 1 ) ( | \ / |
|   t f j r x n u v c z X Y U J C L Q 0 O Z m w q p d b k h   |
|   a o * # M W & 8 % B @ $ # @ █ ░ ▒ ▓ █ ░ ▒ ▓ █             |
|                                                             |
|   [ MATRIX GREEN [0x01] ] | [ ULTRA CRISP HD ]              |
|                                         DEV :: kumarharsh.in|
+-------------------------------------------------------------+
```

![ASCII ME Cyberpunk Terminal Grid](https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop)

![ASCII Matrix Code Visuals](https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&auto=format&fit=crop)

---

## CORE ENGINE FEATURES

* **Zero-Latency Live Matrix Feed:** Converts 60 FPS video directly into high-density ASCII glyphs using HTML5 Canvas 2D spatial sampling.
* **One-Tap HD Photo Snapshot:** Instantly export crisp PNG photos of your ASCII avatar without losing font sharpness or character alignment.
* **Direct Screen Video Recording (WebM):** Capture live ASCII video clips with direct WebM media streaming right in your browser.
* **Cyberpunk Palette Presets:**
  * `MATRIX GREEN [0x01]` -- Default mainframe phosphor green code.
  * `ELECTRIC CYAN [0x02]` -- High-contrast neon cyan glow.
  * `CYBER PINK [0x03]` -- Synthwave magenta pink.
  * `AMBER CRT [0x04]` -- Vintage retro amber terminal glow.
  * `FULL RGB COLOR [0x05]` -- Multi-channel full color text rendering.
  * `MONOCHROME [0x06]` -- High-contrast stark monochrome white.
* **Adaptive S-Curve Contrast Engine:** Automatically sharpens facial silhouettes, eyes, and object contours against a pitch-black background.
* **Raw Text Clipboard Export:** Toggle into raw text mode to view or copy live ASCII text strings directly into your code editor or notes.
* **100% Mobile & Touch Friendly:** Responsive overlay controls designed to fit mobile phones, tablets, and desktop displays flawlessly.
* **100% Client-Side Security:** Your camera stream never leaves your local hardware. Everything is computed on your GPU/CPU canvas context.

---

## TECH STACK & ENGINE PIPELINE

* **Frontend Framework:** React 18 + TypeScript
* **Build System:** Vite
* **Styling:** Tailwind CSS + CRT Scanline Shader Effects
* **Icons:** Lucide React
* **Media Engine:** WebRTC `getUserMedia` + HTMLCanvasElement 2D Context + `MediaRecorder` API

---

## STEP-BY-STEP INSTALLATION & RUN GUIDE

### Prerequisites
Make sure you have Node.js (v18 or higher) and npm installed on your dev terminal.

### Step 1: Clone the Repository
```bash
git clone https://github.com/your-username/ascii-me.git
cd ascii-me
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Launch Local Cyber Deck
```bash
npm run dev
```

Navigate to `http://localhost:3000` in your web browser. Grant camera access when prompted by the security overlay.

---

## PRODUCTION DEPLOYMENT

To compile ASCII ME for production:

```bash
npm run build
```

To run the production bundle locally:

```bash
npm run start
```

---

## HOW TO OPERATE ASCII ME

1. **Initialize Camera:** Click **ALLOW CAMERA** when the security overlay appears.
2. **Select Color Scheme:** Pick your preferred palette using the bottom-left dropdown (`MATRIX GREEN`, `ELECTRIC CYAN`, `CYBER PINK`, etc.).
3. **Adjust Resolution:** Toggle character density between `ULTRA CRISP HD`, `HIGH DETAIL`, and `RETRO MATRIX`.
4. **Take Photo:** Click **CAPTURE** in the top action bar to download a high-definition PNG snapshot.
5. **Record Video:** Click **RECORD** to start recording an ASCII video loop. Click again to save the `.webm` file.
6. **Copy ASCII Text:** Click the document icon in the top toolbar to copy raw ASCII text to your clipboard.

---

## DEVELOPER & FOOTER CREDITS

Engineered with precision by **Kumar Harsh**.

* **Portfolio:** [kumarharsh.in](https://kumarharsh.in)
* **Application:** ASCII ME Live Terminal Engine

---

*ASCII ME // System Online.*
