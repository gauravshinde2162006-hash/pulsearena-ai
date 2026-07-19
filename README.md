<div align="center">
  <img src="https://img.shields.io/badge/PulseArena%20AI-0F172A?style=for-the-badge&logo=react&logoColor=3b82f6" alt="PulseArena AI Logo" />
  <h1>PulseArena AI</h1>
  <p><strong>Next-Generation AI Command Center for Mega-Event Management</strong></p>

  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![React](https://img.shields.io/badge/React-19.2-blue.svg)](https://react.dev)
  [![Vite](https://img.shields.io/badge/Vite-8.1-646CFF.svg)](https://vitejs.dev/)
  [![Zustand](https://img.shields.io/badge/State-Zustand-orange.svg)](https://zustand-demo.pmnd.rs/)
</div>

<br />

## 📖 Project Overview
**PulseArena AI** is a production-grade, highly optimized simulation and command center dashboard designed for managing mega-events (stadiums, festivals, arenas). It leverages a multi-agent artificial intelligence system to dynamically monitor crowd density, predict bottlenecks, route security teams, and autonomously manage emergencies in real time.

## 🚨 Problem Statement
Managing a venue with 80,000+ attendees is chaotic and dangerously unpredictable. Traditional stadium management relies on reactive human monitoring of CCTV feeds and static security deployments. When a crisis occurs (e.g., a fire or a crowd crush), the latency of human decision-making can result in catastrophic outcomes.

## 💡 Solution
PulseArena AI replaces static monitoring with an autonomous, decentralized AI ecosystem. A network of specialized AI agents continuously analyzes real-time sensor data, anticipates crowd surges using predictive algorithms, and proactively issues actionable directives to staff, preventing crises before they happen.

## ✨ Features
- **Real-Time Digital Twin**: Live visualization of stadium zones, heatmaps, and dynamic crowd densities.
- **Autonomous Decision Engine**: Generates contextual, confidence-scored recommendations with projected business impact.
- **Transparent Reasoning Pipeline**: Visually exposes the logic chains and execution times of the AI, proving how decisions were made.
- **Deterministic Simulation Engine**: A 60 FPS physics-synced event loop driving hyper-realistic emergency scenarios (Fire, Medical, Crowd Panic, Weather).
- **Graceful Fallbacks**: Exceptionally robust UI that defaults safely when data feeds drop (No `NaN` or Ghost elements).

---

## 🧠 AI Architecture
The system utilizes a **Decentralized Multi-Agent Topology**. Agents operate independently, listening to global events via a low-latency Event Bus, processing state, and submitting recommendations to the core Decision Engine.

- **Crowd AI**: Monitors density sensors and forecasts surges.
- **Navigation AI**: Dynamically calculates optimal evacuation and redirection routes.
- **Emergency AI**: Triage and classification of real-time crises.
- **Volunteer AI**: Smartly dispatches the closest available personnel based on specialized skills.

## 📐 System Architecture Diagram

```mermaid
graph TD
    subgraph Data Layer
        SE[Simulation Engine]
        RNG[Seeded PRNG]
        Z[Zustand Global Store]
    end

    subgraph Messaging
        EB((High-Perf EventBus))
    end

    subgraph Agent Swarm
        CA[Crowd AI]
        NA[Navigation AI]
        EA[Emergency AI]
        VA[Volunteer AI]
        DE[Decision Engine]
    end

    subgraph Presentation Layer
        DT[Digital Twin UI]
        DP[Decision Panel]
        TL[Event Timeline]
        RP[Reasoning Pipeline]
    end

    SE -->|Tick Data| Z
    SE -->|Scenario Triggers| EB
    
    EB -->|Pub/Sub| CA
    EB -->|Pub/Sub| NA
    EB -->|Pub/Sub| EA
    EB -->|Pub/Sub| VA
    
    CA & NA & EA & VA -->|Submits Intel| DE
    DE -->|Final Directives| EB
    DE -->|Updates| Z

    Z -->|React Memo Re-renders| DT & DP & TL & RP
```

---

## 🧮 Algorithms Used
PulseArena AI leverages advanced, highly optimized algorithms to maintain 60 FPS performance despite complex background calculations:
1. **A* (A-Star) Pathfinding**: Powered by an Indexed Min-Heap for $O(\log n)$ extraction, used by the Navigation AI to route around dynamic hazards.
2. **Largest Triangle Three Buckets (LTTB)**: Downsamples high-frequency time-series data for rendering highly performant historical charts.
3. **Spatial Hashing**: Optimizes 2D proximity lookups (finding nearest volunteers or exits) from $O(n^2)$ to $O(1)$.
4. **Ring Buffers & Object Pools**: Reuses memory for the EventBus queues and UI particles, entirely eliminating V8 Garbage Collection stutters.

## 🛠️ Tech Stack
- **Core**: React 19, Vite
- **State Management**: Zustand
- **Animations**: Framer Motion
- **Data Visualization**: ECharts, D3.js, Recharts
- **Icons**: Lucide React
- **Styling**: Vanilla CSS (CSS Variables, Flexbox/Grid, Glassmorphism)

## 📂 Folder Structure
```text
pulsearena-ai/
├── public/                 # Static assets
├── src/
│   ├── agents/             # Decentralized AI Logic
│   ├── algorithms/         # High-perf data structures (A*, LTTB)
│   ├── components/         # React UI Components
│   │   ├── digital-twin/   # D3/ECharts visualizers
│   │   └── ui/             # Reusable UI (Cards, Panels)
│   ├── engine/             # EventBus, Decision Engine
│   ├── layouts/            # Dashboard shells
│   ├── pages/              # Route views (Analytics, Crowd Intelligence)
│   ├── simulation/         # 60 FPS GameLoop, PRNG Scenarios
│   ├── stores/             # Zustand slices
│   ├── styles/             # Global CSS and Design System
│   └── App.jsx             # React Router Setup
└── package.json
```

---

## ⚡ Performance Optimizations
- **Fixed-Timestep Game Loop**: Built entirely on `requestAnimationFrame` with a fixed-step accumulator, ensuring deterministic physics and AI execution independent of display refresh rates.
- **Surgical React Rendering**: `React.memo` and atomic Zustand selectors ensure that components like the `DecisionPanel` only re-render when their specific subset of data changes.
- **JIT-Friendly Overloads**: Removed dynamic monkey-patching in the A* engine to preserve V8 hidden classes, restoring maximum execution speed.

## ♿ Accessibility Features
- **Semantic ARIA Landmarks**: Utilizing `role="region"`, `role="log"`, and `role="status"` to properly structure the complex dashboard.
- **Live Screen Reader Announcements**: The `ReasoningPipeline` uses `aria-live="polite"` to dynamically read out AI execution steps as they process.
- **Keyboard Navigation**: Implemented standardized, high-contrast `:focus-visible` rings across all interactive elements (`tabIndex={0}`).
- **WCAG Contrast Compliance**: Upgraded muted slate text colors to guarantee a minimum 4.5:1 contrast ratio against the dark background.

## 🔒 Security Considerations
- **No Unused Supply Chain**: Pruned dead dependencies (`leaflet`, `echarts-for-react`) to minimize exposure to CVE vulnerabilities.
- **Strict Linting**: Configured with `oxlint` to guarantee predictable variable scoping and execution.

---

## 🚀 Demo Workflow
1. Navigate to the **Home Dashboard**.
2. Click the **"Trigger Emergency"** button (e.g., Fire or Crowd Panic).
3. Observe the **Event Timeline** log the initial trigger.
4. Watch the **AI Reasoning Pipeline** on the right visualize the Swarm Agents actively processing the crisis.
5. Review the **Decision Engine Panel** as it outputs a final confidence-scored recommendation.

## 📸 Screenshots
*(Add screenshots here)*
- `![Dashboard View](./screenshots/dashboard.png)`
- `![AI Reasoning Pipeline](./screenshots/pipeline.png)`
- `![Digital Twin Mapping](./screenshots/twin.png)`

---

## ⚙️ Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/gauravshinde2162006-hash/pulsearena-ai.git
   cd pulsearena-ai
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

## 💻 Local Development
Start the local Vite development server:
```bash
npm run dev
```
Build for production:
```bash
npm run build
```
Run the high-speed linter:
```bash
npm run lint
```

## 🔮 Future Improvements
- **Web Workers**: Offload A* Pathfinding to a dedicated Web Worker thread for zero main-thread blocking.
- **Backend Integration**: Replace the deterministic `SimulationEngine` with live WebSockets connected to physical stadium IoT sensors.
- **3D Digital Twin**: Upgrade the 2D SVG stadium map to a fully navigable WebGL/Three.js 3D environment.

## 📄 License
This project is licensed under the [MIT License](LICENSE).
