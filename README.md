# 🚚 RouteMaster - Warehouse Order Picker System

A modern web application for calculating optimal warehouse picking routes using BFS (Breadth-First Search) algorithm with TSP optimization.

## 🎯 Overview

RouteMaster is a warehouse order picker system that calculates the shortest path for warehouse workers to collect items efficiently. It uses BFS algorithm to find the shortest path between points and optimizes the visiting order using permutation-based TSP (Traveling Salesman Problem) solving.

![RouteMaster Demo](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css)

## ✨ Features

- **🧭 BFS Pathfinding** - Optimal shortest path calculation using Breadth-First Search
- **🎯 Multi-Target Optimization** - TSP-style optimization for visiting multiple targets
- **📊 Interactive Grid Visualization** - Real-time animated path visualization
- **📱 Responsive Design** - Works on desktop and mobile devices
- **🌙 Dark Mode Support** - Automatic theme switching
- **📤 Export Results** - Copy or download pathfinding results as JSON

## 🏗️ Project Structure

```
RouteMaster/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Main frontend UI component
│   │   ├── layout.tsx            # Root layout
│   │   ├── globals.css           # Global styles
│   │   └── api/
│   │       ├── route.ts          # Base API route
│   │       └── routemaster/
│   │           └── route.ts      # Pathfinding API endpoint
│   ├── components/
│   │   └── ui/                   # shadcn/ui components
│   ├── hooks/                    # Custom React hooks
│   └── lib/
│       ├── pathfinding.ts        # Core BFS pathfinding algorithm
│       ├── db.ts                 # Database configuration
│       └── utils.ts              # Utility functions
├── prisma/
│   └── schema.prisma             # Database schema
├── public/                       # Static assets
├── package.json                  # Dependencies
├── tailwind.config.ts            # Tailwind configuration
├── tsconfig.json                 # TypeScript configuration
└── README.md                     # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ or Bun
- npm, yarn, or bun

### Installation

```bash
# Clone the repository
git clone https://github.com/sariyakhanamaiml2024-eng/ROUTE.git

# Navigate to project directory
cd ROUTE

# Install dependencies
bun install
# or
npm install

# Start development server
bun run dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

### Build for Production

```bash
bun run build
# or
npm run build

bun start
# or
npm start
```

## 📖 How It Works

### Grid System

The warehouse is represented as a 2D grid where:
- `0` = Walkable path (empty space)
- `1` = Obstacle (shelves, walls, etc.)
- `2` = Target item location

### Algorithm

1. **BFS (Breadth-First Search)**: Finds the shortest path between two points
2. **TSP Optimization**: For multiple targets, the algorithm evaluates all permutations to find the optimal visiting order

### Input Format

```json
{
  "grid": [
    [0, 0, 0, 0],
    [0, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 2, 0, 0]
  ],
  "start": [0, 0],
  "targets": [[3, 1]]
}
```

### Output Format

```json
{
  "total_steps": 5,
  "path": [[0,0], [1,0], [2,0], [3,0], [3,1]],
  "target_reached": true,
  "execution_time_ms": 2
}
```

## 🔌 API Endpoints

### POST `/api/routemaster`

Calculate the shortest path for warehouse picking.

**Request Body:**
```json
{
  "grid": number[][],
  "start": [number, number],
  "targets": [number, number][]
}
```

**Response:**
```json
{
  "total_steps": number,
  "path": [number, number][],
  "target_reached": boolean,
  "execution_time_ms": number
}
```

### GET `/api/routemaster`

Returns API information and example usage.

## 🛠️ Technology Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **TypeScript 5** - Type-safe JavaScript
- **Tailwind CSS 4** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible UI components
- **Framer Motion** - Smooth animations
- **Lucide React** - Beautiful icons

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Prisma** - Database ORM (configurable)
- **BFS Algorithm** - Shortest path calculation

### Development Tools
- **ESLint** - Code linting
- **Bun** - Fast package manager

## 📊 Example Use Cases

1. **Single Item Pickup**: Calculate path to one target location
2. **Multi-Item Order**: Find optimal route to collect multiple items
3. **Warehouse Layout Testing**: Test different warehouse configurations

## 🎨 UI Components

The application uses shadcn/ui components for a consistent, accessible interface:

- Cards for input/output sections
- Textarea for JSON input
- Buttons for actions (Calculate, Reset, Replay)
- Badges for status indicators
- Tabs for formatted/raw output view
- Alert for error display

## 🧪 Testing Different Scenarios

### Simple Single Target
```json
{
  "grid": [[0, 0, 0], [0, 0, 0], [0, 2, 0]],
  "start": [0, 0],
  "targets": [[2, 1]]
}
```

### Multiple Targets
```json
{
  "grid": [
    [0, 0, 0, 0],
    [0, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 2, 2, 0]
  ],
  "start": [0, 0],
  "targets": [[3, 1], [3, 2]]
}
```

### With Obstacles
```json
{
  "grid": [
    [0, 0, 1, 0],
    [1, 0, 1, 0],
    [0, 0, 0, 0],
    [0, 1, 2, 0]
  ],
  "start": [0, 0],
  "targets": [[3, 2]]
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👥 Authors

- **HACKARENA 2026** - RouteMaster Team

## 🙏 Acknowledgments

- Built with Next.js and React
- UI components from shadcn/ui
- Icons from Lucide
- Algorithm inspired by warehouse optimization research

---

**Built with ❤️ for HACKARENA 2026**
