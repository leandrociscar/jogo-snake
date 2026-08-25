# ⚽ Snake Haaland

A modern, 3D-styled twist on the classic Snake game — built with plain HTML, CSS, and vanilla JavaScript (no frameworks, no build step). Guide a snake with a stylized Erling Haaland-inspired head around a glowing soccer pitch, gobbling soccer balls to grow and rack up points, with glassmorphism UI, glossy 3D tiles, and a persistent high score.

## Features
- Smooth grid-based movement with arrow keys or WASD, pause with Space
- 3D-look rendering: gradient-shaded body segments, drop shadows, a glowing soccer-ball food item, and a caricature snake head that turns to face the direction of travel
- Glassmorphism UI with a tilted perspective arena, gradient title, and animated HUD
- High score saved locally between sessions

## Run it
No build step required — just serve the folder statically and open it in a browser:

\`\`\`bash
python -m http.server 8765
\`\`\`

Then visit `http://localhost:8765`.

## Tech stack
HTML5 Canvas · CSS3 (gradients, glassmorphism, 3D perspective) · Vanilla JavaScript
