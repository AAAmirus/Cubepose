<div align="center">

# Cubepose

*A calm, tactile 3D spatial puzzle for the web.*

Rotate, fit, and snap polycube pieces into a glowing 3D container — working around blocked cells until every last space clicks into place.

[**Play at cubepose.ru →**](https://cubepose.ru)

<br />

<img width="800" height="450" alt="preview" src="https://github.com/user-attachments/assets/75dc6530-7bf7-4bfb-9920-b5d2836073bd" />

<br />

</div>

---

### The Idea

**Cubepose** is about spatial intuition and clean geometry. No timers, no clutter — just warm gradients, soft orthographic 3D, and the quiet satisfaction of finding the one orientation that makes a cube complete.

- **Tactile 3D assembly** — drag pieces straight from the tray and snap them into empty cells.
- **Work around obstacles** — gray cells are locked; rotate across axes to build around them.
- **Play anywhere** — smooth mouse controls on desktop and a dedicated touch mode (`Move` / `Rotate`) on mobile.

---

### How to Play

| | Desktop | Mobile |
| :--- | :--- | :--- |
| **Move & Place** | `LMB` + Drag | `Move` mode + Drag |
| **Rotate Piece** | `RMB` + Drag | `Rotate` mode + Swipe |
| **Orbit Camera** | Drag empty space | One-finger drag |
| **Zoom** | Scroll wheel | Pinch |

---

<details>
<summary><strong>Run locally</strong></summary>

<br />

```bash
git clone https://github.com/AAAmirus/Cubepose.git
cd Cubepose
npm install
npm run dev
```

Or with Docker:

```bash
docker compose up --build
```

</details>

<br />

<div align="center">
  <sub>Built with React, TypeScript, Three.js &amp; React Three Fiber</sub>
</div>