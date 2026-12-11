import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import Admin from './pages/Admin';
import { supabase } from './supabaseClient';

jest.mock('react-router-dom', () => ({ Link: ({ children }) => children }), { virtual: true });
jest.mock('./supabaseClient', () => ({
  supabase: {
    auth: { onAuthStateChange: jest.fn(), getUser: jest.fn(), signInWithPassword: jest.fn(), signOut: jest.fn() },
    from: jest.fn()
  }
}));

let callback;
const unsubscribe = jest.fn();
beforeEach(() => {
  jest.clearAllMocks();
  supabase.auth.onAuthStateChange.mockImplementation(fn => {
    callback = fn;
    return { data: { subscription: { unsubscribe } } };
  });
});

function session(role) {
  act(() => callback('SIGNED_IN', { user: { app_metadata: { role } } }));
}

test('anonymous visitor sees login without querying leads', () => {
  render(<Admin />);
  expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
  expect(supabase.from).not.toHaveBeenCalled();
});

test('ordinary user cannot see admin dashboard', () => {
  render(<Admin />);
  session('user');
  expect(screen.queryByText('Painel de Leads - Imperium Wolf')).not.toBeInTheDocument();
  expect(supabase.from).not.toHaveBeenCalled();
});

test('admin can see dashboard and sign out', () => {
  render(<Admin />);
  session('admin');
  expect(screen.getByText('Painel de Leads - Imperium Wolf')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Sair' }));
  expect(supabase.auth.signOut).toHaveBeenCalledTimes(1);
});

test('refresh rejects revoked admin role before querying leads', async () => {
  supabase.auth.getUser.mockResolvedValue({ data: { user: { app_metadata: { role: 'user' } } }, error: null });
  render(<Admin />);
  session('admin');
  fireEvent.click(screen.getByRole('button', { name: 'Atualizar Lista' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument());
  expect(supabase.from).not.toHaveBeenCalled();
});

test('unmount unsubscribes from auth events', () => {
  const { unmount } = render(<Admin />);
  unmount();
  expect(unsubscribe).toHaveBeenCalled();
});
