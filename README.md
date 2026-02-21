# DIMS Frontend - DocAgent Studio

> **Document Intelligence Management System** - A comprehensive platform for building, managing, and deploying AI agents for document processing and automation.

## 🚀 Overview

DocAgent Studio is a modern web application that enables users to create, configure, and deploy AI agents for document intelligence tasks. The platform provides a user-friendly interface for managing conversational agents, worker agents, document processing, knowledge bases, and more.

### Key Features

- **🤖 AI Agent Management**: Create and deploy both conversational and worker agents
- **📄 Document Processing**: Intelligent document analysis, training, and configuration
- **🧠 Knowledge Base**: Manage and process knowledge repositories
- **⚡ Action Packages**: Pre-built actions for agent automation
- **🔐 Role-Based Access Control**: Comprehensive permission system
- **📊 Analytics & Monitoring**: Real-time insights and audit logs
- **🎨 Modern UI/UX**: Built with Next.js 15, React 19, and Tailwind CSS

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15 with App Router
- **UI Library**: React 19
- **Styling**: Tailwind CSS 4
- **Components**: Radix UI primitives with shadcn/ui
- **State Management**: Zustand + TanStack Query
- **Forms**: React Hook Form with Zod validation
- **Rich Text**: TipTap editor
- **PDF Processing**: PDF.js
- **Charts**: Custom chart components

### Development Tools
- **Language**: TypeScript 5
- **Linting**: ESLint 9
- **Package Manager**: npm
- **Containerization**: Docker & Docker Compose

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── agents/            # Agent management pages
│   ├── documents/         # Document processing pages
│   ├── knowledge/         # Knowledge base management
│   ├── actions/           # Action package management
│   ├── settings/          # System settings & configuration
│   ├── conversational-agents/  # Chat interface
│   └── worker-agents/     # Worker agent execution
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components (shadcn/ui)
│   ├── custom/           # Custom business components
│   ├── layout/           # Layout components
│   └── auth/             # Authentication components
├── services/             # API service layer
├── types/                # TypeScript type definitions
├── hooks/                # Custom React hooks
├── utils/                # Utility functions
├── constants/            # Application constants
└── lib/                  # Library configurations
```

## 🚀 Getting Started

### Prerequisites

- Node.js 22+ 
- npm 10+
- Docker (optional, for containerized deployment)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd dims-fe
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api
   NEXT_PUBLIC_ENV=development
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Available Scripts

```bash
# Development
npm run dev          # Start development server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint

# Docker
docker-compose up --build app    # Build and run with Docker
docker-compose down              # Stop Docker containers
```

## 🐳 Docker Deployment

### Quick Start with Docker

1. **Set environment variables**
   ```bash
   export NEXT_PUBLIC_API_BASE_URL=http://your-api-server:8000/api
   export TAG=latest
   ```

2. **Build and run**
   ```bash
   docker-compose up --build app
   ```

3. **Access the application**
   Open [http://localhost:3000](http://localhost:3000)

### Docker Configuration

The application uses a multi-stage Docker build:
- **Builder stage**: Installs dependencies and builds the application
- **Runner stage**: Serves the production build with Node.js 22 Alpine

## 🏗️ Architecture

### Core Modules

#### 1. **Agent Management** (`/agents`)
- Create and configure AI agents
- Support for both conversational and worker agents
- Runbook management and versioning
- Template-based agent creation

#### 2. **Document Processing** (`/documents`)
- Document type configuration
- Training data management
- Content extraction and analysis
- Format validation and processing

#### 3. **Knowledge Base** (`/knowledge`)
- Knowledge repository management
- Document chunking and indexing
- Search and retrieval optimization
- Data source integration

#### 4. **Action Packages** (`/actions`)
- Pre-built action libraries
- Custom action development
- Action package deployment
- Integration management

#### 5. **Settings & Administration** (`/settings`)
- User and role management
- API key configuration
- Model management
- Audit logging
- System monitoring

### Authentication & Authorization

The application implements a comprehensive permission system:

- **Scope-based access control**
- **Role-based permissions**
- **Route-level protection**
- **Component-level guards**

Available scopes:
- `api`: Full system access
- `agent_read/admin`: Agent management
- `document_read/admin`: Document processing
- `action_package_read/admin`: Action packages
- `kb_read/admin`: Knowledge base
- `conversation_read`: Conversational agents
- `work_item_read`: Worker agents
- `llm_access`: Model access
- `token_admin`: API key management

## 🎨 UI/UX Features

### Design System
- **Modern Interface**: Clean, professional design
- **Dark/Light Mode**: Theme switching support
- **Responsive Design**: Mobile-first approach
- **Accessibility**: WCAG compliant components

### Key Components
- **Rich Text Editor**: TipTap-based editor for content creation
- **PDF Viewer**: Integrated PDF viewing and annotation
- **Data Tables**: Advanced filtering, sorting, and pagination
- **Charts & Analytics**: Visual data representation
- **File Upload**: Drag-and-drop file handling
- **Real-time Updates**: WebSocket integration for live data

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API base URL | `http://localhost:8000/api` |
| `NEXT_PUBLIC_ENV` | Environment mode | `development` |

### Build Configuration

- **Next.js 15**: Latest features and optimizations
- **Turbopack**: Fast development builds
- **TypeScript**: Strict type checking
- **Tailwind CSS 4**: Latest styling features

## 📊 Performance

### Optimizations
- **Code Splitting**: Automatic route-based splitting
- **Image Optimization**: Next.js Image component
- **Bundle Analysis**: Built-in bundle analyzer
- **Caching**: TanStack Query for API caching
- **Lazy Loading**: Component-level lazy loading

### Monitoring
- **Error Tracking**: Built-in error boundaries
- **Performance Metrics**: Core Web Vitals tracking
- **Audit Logs**: User action logging
- **System Health**: Real-time status monitoring

## 🤝 Contributing

### Development Guidelines

1. **Code Style**
   - Use TypeScript for all new code
   - Follow ESLint configuration
   - Use Prettier for formatting

2. **Component Development**
   - Use functional components with hooks
   - Implement proper TypeScript types
   - Follow shadcn/ui patterns

3. **State Management**
   - Use TanStack Query for server state
   - Use Zustand for client state
   - Minimize prop drilling

4. **Testing**
   - Write unit tests for utilities
   - Test component behavior
   - Integration tests for critical flows

### Pull Request Process

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is proprietary software. All rights reserved.

## 🆘 Support

For support and questions:
- **Email**: [Support Email]
- **Documentation**: [Internal Documentation]
- **Issues**: [Issue Tracker]

## 🔄 Version History

- **v0.1.0**: Initial release with core functionality
- **Current**: Feature development and enhancements

---

**Built with ❤️ by the TMA Development Team**