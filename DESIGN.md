# Design Brief

## Direction
Game-Show Rose/Burgundy — Dark sophisticated gaming UI with muted burgundy foundation and vibrant leaderboard celebration hierarchy. Pill-shaped cards rank players with sage green for top 2, coral pink for rest.

## Tone
Modern game-show aesthetic with burgundy elegance — bold circular avatars, white typography, pill-shaped leaderboard cards with distinct rank colors create playful hierarchy and clear visual feedback.

## Differentiation
Leaderboard as stacked wide pill-shaped cards with circular avatar initials; top 2 ranks glow in sage green, others in salmon/coral pink. Bold sans-serif player names. Dark muted burgundy background throughout — admin controls preserved.

## Color Palette

| Token      | OKLCH            | Role                              |
| ---------- | ---------------- | --------------------------------- |
| background | 0.14 0.018 15    | Dark muted burgundy base          |
| foreground | 0.94 0.012 15    | Near-white text on burgundy       |
| primary    | 0.65 0.26 305    | Vivid magenta/purple accents      |
| accent     | 0.72 0.21 60     | Golden yellow highlights          |
| success    | 0.65 0.20 145    | Sage green (leaderboard rank 1-2) |
| warning    | 0.60 0.22 40     | Coral salmon (leaderboard rank 3+)|
| card       | 0.18 0.022 15    | Slightly elevated burgundy card   |
| border     | 0.3 0.025 15     | Visible separation on burgundy    |

## Typography
- Display: Bricolage Grotesque — bold hero headlines, question text, player names
- Body: DM Sans — descriptive text, timer counts, scores
- Scale: Hero `text-6xl md:text-7xl font-bold`, H2 `text-4xl font-bold`, Label `text-sm font-semibold`, Body `text-base md:text-lg`

## Elevation & Depth
Four-layer depth: dark burgundy background (L 0.14) → cards (L 0.18) → buttons/interactive (L 0.25+) → floating leaderboard with soft shadow, rank-specific colors (sage green, coral pink).

## Structural Zones

| Zone       | Background       | Color                    | Notes                          |
| ---------- | ---------------- | ------------------------ | ------------------------------ |
| Header     | card (0.18)      | burgundy-tinted          | Admin sidebar, role badge      |
| Content    | background (0.14)| muted burgundy           | Question card centered         |
| Leaderboard| Rank-specific    | Sage green (1-2), Coral (3+) | Pill-shaped cards, avatars |
| Buttons    | primary/chart    | Accent glow              | Four color-coded answer zones  |

## Leaderboard Design
- Layout: Wide pill-shaped (`rounded-full`) stacked vertically, full width with 24px horizontal padding
- Rank 1-2: Sage green (L 0.65 H 145°), black text, celebration color
- Rank 3+: Coral pink (L 0.60 H 40°), white text, secondary hierarchy
- Avatar: Circular (12px), initials in bold sans-serif, centered
- Score: Right-aligned, bold white, prominent sizing
- Motion: Smooth transition on hover, subtle scale change

## Spacing & Rhythm
Mobile-first: 16px gutters, 24px between sections, pill cards have 24px horizontal padding. Answer buttons adapt to viewport. Sidebar appears md+.

## Component Patterns
- Buttons: Full-width answer zones, primary/chart colors, 56px min height, hover scale 1.02
- Cards: Rounded (leaderboard pills are `rounded-full`), bg-card, soft shadow
- Avatars: Circular (w-12 h-12), centered initials, white text on dark

## Motion
- Leaderboard: Fade-in + slide-up 0.4s ease-out
- Rank colors: Distinct visual feedback without animation
- Timer: Countdown pulse red at <5s, pop animation each second
- Transition: All interactive elements use `transition-smooth` (0.3s cubic-bezier)

## Constraints
- Mobile-first viewport (sm 640px, md 768px+)
- Dark mode only (burgundy palette)
- High contrast: white text on dark burgundy (L diff ≥ 0.8)
- Leaderboard cards use rank-specific colors (sage green, coral pink)
- Admin controls remain fully visible and functional

## Signature Detail
Leaderboard pill-shaped cards with circular avatars and rank-specific color hierarchy (sage green top 2, coral pink rest) — a distinctive visual pattern that celebrates player progression while maintaining game-show energy.
