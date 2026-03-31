# Bank-Scale PQC Readiness Workbench

An interactive platform that maps cryptographic dependencies across banking systems, simulates quantum-era failure scenarios, scores migration urgency, and generates an actionable post-quantum transition roadmap.

Aligned with **NIST FIPS 203/204/205** standards and **FS-ISAC** post-quantum transition guidance.

## Features

### 1. Cryptographic Asset Inventory
- 175+ realistic bank assets across 15 categories (payment gateways, ATM networks, mobile banking APIs, HSMs, authentication flows, card routing, vendor/SaaS, interbank messaging, core banking, PKI, key management, and more)
- Per-asset tracking of crypto primitives, protocols, libraries, data sensitivity, shelf life, dependency risk, migration difficulty, business criticality, and regulatory impact
- Interactive dependency graph (React Flow) with 349 dependency edges
- Filterable/sortable table with search, category, and vulnerability filters

### 2. Quantum Threat Scenario Engine
Five realistic quantum attack scenarios:
- **Harvest Now, Decrypt Later** — PII exfiltration via captured encrypted traffic
- **Forged ATM Update Signatures** — malicious firmware deployment across ATM fleet
- **Broken Certificate Trust** — interbank authentication impersonation
- **Vendor Dependency Delay Cascade** — migration bottleneck from vendor lock-in
- **Payment Routing Key Exposure** — in-flight transaction interception

Each scenario simulates cascading failures through the dependency graph with BFS propagation, computing financial impact, blast radius, customer records exposed, and estimated recovery time.

### 3. Migration Prioritization Model
Eight-factor weighted scoring engine:
- Quantum exposure (Shor's/Grover's vulnerability)
- Data longevity risk (harvest-now-decrypt-later relevance)
- Blast radius (transitive dependency impact)
- Operational criticality
- Regulatory sensitivity
- Customer trust impact
- Migration complexity
- Vendor lock-in

Assets are categorized as **Migrate Now**, **Hybridize First**, **Monitor/Low Urgency**, or **Blocked by Dependency** and displayed in an interactive Kanban board with per-asset score breakdowns.

### 4. Crypto-Agility Roadmap Generator
Generates phased 30/90/180-day migration plans using:
- Topological sorting of dependency graph (upstream-first ordering)
- Capacity-based scheduling with configurable resource allocation
- Action classification: migrate to PQC, deploy hybrid, vendor engagement, audit
- Blocker identification and prerequisite tracking
- Exportable as JSON

### 5. Executive Dashboard
- KPI cards: total assets, quantum-vulnerable count, migration progress, 3-year cost of delay
- Risk heatmap (D3): asset categories × threat scenarios
- Cost-of-delay curve: cumulative risk exposure over 36 months (sigmoid model)
- Migration status by category (stacked bar)
- Cryptographic primitive usage distribution
- Top exposed assets ranked list

### 6. Technical Drill-Down
- Full interactive dependency graph with zoom/pan/drag
- Cryptographic primitives table with vulnerability status and PQC replacement recommendations
- Certificate inventory with expiry tracking
- Protocol and library distribution charts
- Vendor PQC readiness breakdown (committed / roadmap published / no plan / unknown)

## Tech Stack

- **Next.js 15** (App Router, Turbopack)
- **TypeScript**
- **Tailwind CSS 4** with custom dark theme
- **React Flow** (@xyflow/react) for dependency graphs
- **Recharts** for standard charts
- **D3.js** for heatmaps and custom visualizations
- **TanStack Table** for data tables
- **Zustand** for state management
- **Lucide React** for icons

All computation runs client-side. No backend required — seed data ships as static JSON.

## Getting Started

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build
```

Open [http://localhost:3000](http://localhost:3000) to access the workbench.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── executive/          # Executive dashboard
│   ├── technical/          # Technical drill-down
│   ├── inventory/          # Asset inventory + detail pages
│   ├── threats/            # Threat scenario engine
│   ├── migration/          # Migration prioritization (Kanban)
│   ├── roadmap/            # Crypto-agility roadmap
│   └── settings/           # Import/export/reset
├── components/
│   ├── charts/             # D3 heatmap, Recharts charts
│   ├── graphs/             # React Flow dependency graph
│   ├── cards/              # KPI cards
│   ├── tables/             # TanStack Table components
│   └── layout/             # Sidebar, TopBar
├── lib/
│   ├── models/             # TypeScript interfaces and enums
│   ├── engine/             # Scoring, threat simulation, roadmap generation
│   ├── store/              # Zustand stores
│   └── utils/              # Crypto primitives knowledge base
└── public/data/            # Seed data (175 assets, 349 deps, 5 threats, 25 vendors)
```

## Seed Data

The workbench ships with realistic seed data modeling a Tier 1 bank:
- **175 cryptographic assets** across payment processing, ATM networks, mobile banking, HSMs, authentication, card routing, vendor dependencies, interbank messaging, core banking, PKI, key management, and database encryption
- **349 dependency edges** representing real-world crypto/network/auth/data/vendor relationships
- **25 vendors** with PQC readiness assessments (Thales, AWS, SWIFT, Visa, Mastercard, Temenos, etc.)
- **5 quantum threat scenarios** with detailed attack vectors and impact modeling

## Key Algorithms

### Scoring Engine
Weighted composite score (0-100) across 8 factors. Weights prioritize quantum exposure (0.20) and blast radius (0.15) while penalizing migration complexity (-0.08) and vendor lock-in (-0.07). Category thresholds: ≥70 = Migrate Now, ≥40 = Hybridize First, <40 = Monitor. Hard vendor dependencies override to Blocked.

### Threat Simulation
BFS cascade through dependency graph from directly-affected assets. Financial impact computed as `criticality × $500K × cascade_decay_factor`. Records exposure estimated from data sensitivity and transaction volume. Recovery time modeled at ~2.5 days per affected system.

### Cost of Delay
Sigmoid-based probability model: `P(threat) = sigmoid((month - shelf_life×6) / steepness)`. Produces exponentially increasing risk curve demonstrating urgency of migration.

### Roadmap Generation
Topological sort ensures upstream dependencies (root CAs, HSMs) are migrated before dependent systems. Capacity-constrained scheduling fills 30-day, 90-day, and 180-day phases. Blocked assets trigger vendor engagement actions in the first phase.
