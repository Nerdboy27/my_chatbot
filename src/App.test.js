import { render, screen } from '@testing-library/react';
import App from './App';

test('renders neighborhood planner shell', () => {
  render(<App />);
  expect(screen.getByText(/Neighborhood Events Planner/i)).toBeInTheDocument();
  expect(screen.getByText(/AI Assistant/i)).toBeInTheDocument();
  expect(screen.getByText(/Plan events with color/i)).toBeInTheDocument();
});
