import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '../App.jsx';

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('app navigation', () => {
  it('renders the English home page and navigates to the classes catalog from search', () => {
    renderApp();

    expect(
      screen.getByRole('heading', {
        name: 'Book a room, take a class, get a ride, or lend a hand.',
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Classes' }));
    fireEvent.click(screen.getByRole('button', { name: 'Find classes' }));

    expect(screen.getByRole('heading', { name: 'Classes' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Watercolor Landscapes' })).toBeInTheDocument();
  });

  it('renders the Spanish home page at /es', () => {
    renderApp('/es');

    expect(
      screen.getByRole('heading', {
        name: 'Reserva un salón, toma una clase, pide transporte o da una mano.',
      }),
    ).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('lang', 'es');
  });

  it('shows a not-found page for unknown routes and returns home', () => {
    renderApp('/not-a-real-page');

    expect(screen.getByRole('heading', { name: 'We couldn’t find that page' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Back to home' }));

    expect(
      screen.getByRole('heading', {
        name: 'Book a room, take a class, get a ride, or lend a hand.',
      }),
    ).toBeInTheDocument();
  });
});
