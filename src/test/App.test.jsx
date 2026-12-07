import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App.jsx';
import { language } from '../lib/i18n.js';

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('app navigation', () => {
  // Visiting /es saves Spanish as the chosen language, so each test starts in English.
  beforeEach(() => {
    localStorage.clear();
    language.set({ lang: 'en' });
  });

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

  it('keeps the chosen language on other pages', () => {
    language.set({ lang: 'es' });
    renderApp('/not-a-real-page');

    expect(screen.getByRole('heading', { name: 'No encontramos esa página' })).toBeInTheDocument();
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
