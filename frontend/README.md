# World Talents Frontend

React-based frontend application for the World Talents networking platform.

## Features

- Modern React 18 with hooks
- Redux Toolkit for state management
- Material-UI components
- Responsive design
- Real-time updates with Socket.io
- Form validation with Formik and Yup
- API integration with Axios

## Prerequisites

- Node.js 18+
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Start development server:
```bash
npm start
```

## Available Scripts

- `npm start` - Start development server
- `npm test` - Run tests
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## Project Structure

```
src/
├── components/     # Reusable components
├── pages/         # Page components
├── services/      # API services
├── store/         # Redux store and slices
├── hooks/         # Custom React hooks
├── utils/         # Utility functions
└── App.js         # Main app component
```

## Key Technologies

- React 18
- Redux Toolkit
- React Router v6
- Material-UI v5
- Axios
- Formik & Yup
- React Query
- Socket.io Client

## Development

### Code Style

We use ESLint and Prettier for code formatting. Run `npm run lint` to check for issues.

### Testing

Tests are written using Jest and React Testing Library. Run `npm test` to execute tests.

### Building

To create a production build:
```bash
npm run build
```

## Docker

Build Docker image:
```bash
docker build -t world-talents-frontend .
```

Run container:
```bash
docker run -p 3000:3000 world-talents-frontend
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## License

ISC License
