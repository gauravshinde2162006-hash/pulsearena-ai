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

## ✨ Highlights
- **Multi-Agent AI**: Decentralized swarm of specialized agents (Crowd, Navigation, Emergency, Volunteer).
- **Digital Twin**: Live 2D visualization of stadium zones, heatmaps, and dynamic crowd densities.
- **Event-Driven Architecture**: High-performance, decoupled EventBus for inter-agent communication.
- **Real-Time Simulation**: 60 FPS deterministic GameLoop with seeded PRNG scenarios.
- **Explainable AI**: Transparent reasoning pipelines detailing execution times and confidence scores.
- **AI Decision Engine**: Generates actionable, context-aware recommendations.
- **Responsive Dashboard**: Premium glassmorphism UI built with modern React.
- **Accessibility**: Full ARIA support, keyboard navigation, and WCAG contrast compliance.
- **Production Ready UI**: Graceful fallbacks for missing data (No `NaN` or empty states).

## 🚨 Problem Statement
Managing a venue with 80,000+ attendees is chaotic and dangerously unpredictable. Traditional stadium management relies on reactive human monitoring of CCTV feeds and static security deployments. When a crisis occurs (e.g., a fire or a crowd crush), the latency of human decision-making can result in catastrophic outcomes.

## 💡 Why PulseArena AI
Stadium management is inherently difficult due to the massive scale and chaotic nature of human crowds. Current systems are fundamentally reactive—operators only respond *after* an incident is reported via radio or spotted on a camera grid. This delay costs precious minutes during emergencies. 

PulseArena AI flips this paradigm to be proactive. By using continuous sensor simulation and AI forecasting, the system identifies the *precursors* to a crisis (e.g., a 15% unexpected spike in corridor density). AI improves safety by processing thousands of data points instantly, eliminating human cognitive overload, and deploying staff exactly where they are needed before a situation escalates.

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
PulseArena AI leverages tailored data structures and algorithms to maintain high performance during complex background calculations:

1. **A* (A-Star) Pathfinding**: Powered by a custom Priority Queue using an Indexed Min-Heap, providing $O(\log n)$ extraction and $O(1)$ priority updates, used by the Navigation AI to route around dynamic hazards.
2. **Largest Triangle Three Buckets (LTTB)**: Downsamples high-frequency time-series data, preserving visual characteristics of historical charts while drastically reducing rendering overhead.
3. **Spatial Hashing**: Optimizes 2D proximity lookups (finding nearest volunteers or exits), improving average-case search complexity from $O(n^2)$ to $O(1)$ in sparsely populated grids.
4. **Ring Buffers & Object Pools**: Manages memory for the EventBus queues, reducing garbage collection pressure during high-frequency message broadcasting.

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
- **Fixed-Timestep Game Loop**: Built on `requestAnimationFrame` with an accumulator, decoupling the simulation tick rate from the display refresh rate to ensure stable physics.
- **Selective Zustand Subscriptions**: Components select only the specific atomic state fields they require (e.g., `state => state.density`), preventing unnecessary cascading re-renders.
- **Lazy Rendering**: Route-level code splitting using `React.lazy` and `<Suspense>` ensures minimal initial bundle size.
- **React.memo**: Applied to heavy UI components like `MetricCard` and `DecisionPanel` to bypass reconciliation when props remain unchanged.
- **Efficient Event Dispatch**: The central `EventBus` avoids deep object cloning where possible, maintaining a strict pub/sub payload contract.

## ♿ Accessibility Features
- **Semantic HTML & ARIA Landmarks**: Utilizes `<header>`, `<main>`, `<nav>`, alongside `role="region"`, `role="log"`, and `role="status"` to properly structure the complex dashboard.
- **Live Screen Reader Announcements**: The Reasoning Pipeline uses `aria-live="polite"` to dynamically announce AI execution steps without interrupting the user.
- **Keyboard Navigation**: Implemented standardized, high-contrast `:focus-visible` rings across all interactive elements and buttons.
- **WCAG Contrast Compliance**: Upgraded muted text colors to guarantee readability against dark backgrounds.
- **Graceful Fallbacks**: The UI safely handles missing or initial data (defaults to "Status nominal") rather than displaying broken variables or blank cards.

## 🔒 Security Considerations
- **No Unused Supply Chain**: Pruned dead dependencies to minimize exposure to CVE vulnerabilities.
- **Strict Linting**: Configured with `oxlint` to guarantee predictable variable scoping and execution.

---

## 🚀 Demo Workflow

<!-- TODO: Add a high-quality GIF demonstrating the full workflow below -->
<!-- [Demo GIF Placeholder] -->

1. Navigate to the **Home Dashboard**.
2. Click the **"Simulate Scenario"** dropdown in the top navigation bar.
3. Select an emergency (e.g., Fire, Medical Emergency, Crowd Panic).
4. Observe the **Event Timeline** log the initial trigger.
5. Watch the **AI Reasoning Pipeline** visualize the Swarm Agents actively processing the crisis in real time.
6. Review the **Decision Engine Panel** as it outputs a final confidence-scored recommendation and business impact analysis.

## 📸 Screenshots

<!-- TODO: Replace these placeholders with actual screenshots once captured -->

### Dashboard Overview
<!-- ![Dashboard View](./screenshots/dashboard.png) -->

### Digital Twin Visualization
<!-- ![Digital Twin Mapping](./screenshots/twin.png) -->

### AI Reasoning Pipeline
<!-- ![AI Reasoning Pipeline](./screenshots/pipeline.png) -->

### System Architecture
<!-- ![System Architecture](./screenshots/architecture.png) -->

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
- **Web Workers**: Offload A* Pathfinding to a dedicated Web Worker thread for zero main-thread blocking during complex route generation.
- **Backend Integration**: Replace the deterministic `SimulationEngine` with live WebSockets connected to physical stadium IoT sensors.
- **3D Digital Twin**: Upgrade the 2D SVG stadium map to a fully navigable WebGL/Three.js 3D environment.

## 📄 License
This project is licensed under the [MIT License](LICENSE).
