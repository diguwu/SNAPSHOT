import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import { AUTH_STORAGE_KEY } from './services/photoApi';

jest.setTimeout(15000);

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = jest.fn();
  URL.createObjectURL = jest.fn(() => 'blob:mock-url');
  URL.revokeObjectURL = jest.fn();
  HTMLAnchorElement.prototype.click = jest.fn();
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
});

function renderWithRouter(initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>
  );
}

function seedSession(role = 'user') {
  const user =
    role === 'admin'
      ? {
          id: 'demo-admin',
          name: 'Gallery Admin',
          email: 'admin@snapshot.dev',
          role: 'admin',
        }
      : {
          id: 'demo-user',
          name: 'Gallery Member',
          email: 'user@snapshot.dev',
          role: 'user',
        };
  window.localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({ user, token: `local-${role}` })
  );
}

test('shows photo showcase and switchable User and Admin Login tabs before website loads', async () => {
  renderWithRouter(['/']);

  expect(
    screen.getByRole('heading', { name: /Welcome to the Archive/i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Alpine Ridge at Dawn' })
  ).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'User Login' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Admin Login' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Preview Concrete Lightwell' }));
  expect(
    screen.getByRole('heading', { name: 'Concrete Lightwell' })
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Use Demo User' }));
  fireEvent.click(screen.getByRole('button', { name: 'Enter User Panel' }));

  await waitFor(() => {
    expect(
      screen.getByRole('heading', { name: /Curated Frames & Light/i })
    ).toBeInTheDocument();
  });

  expect(screen.queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: '+ Add New Photo' })).not.toBeInTheDocument();
  expect(
    screen.getByRole('link', { name: /Favorites 0/i })
  ).toBeInTheDocument();
});

test('switches to Admin Login tab without demo shortcut, rejects non-admin, and logs in Admin', async () => {
  renderWithRouter(['/']);

  fireEvent.click(screen.getByRole('tab', { name: 'Admin Login' }));

  expect(
    screen.queryByRole('button', { name: 'Use Demo Admin' })
  ).not.toBeInTheDocument();
  expect(screen.queryByText(/Demo Admin:/i)).not.toBeInTheDocument();

  fireEvent.change(screen.getByLabelText('Admin Email'), {
    target: { value: 'user@snapshot.dev' },
  });
  fireEvent.change(screen.getByLabelText('Admin Password'), {
    target: { value: 'user123' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Enter Admin Panel' }));

  await waitFor(() => {
    expect(
      screen.getByText(/does not have Admin privileges/i)
    ).toBeInTheDocument();
  });

  fireEvent.change(screen.getByLabelText('Admin Email'), {
    target: { value: 'admin@snapshot.dev' },
  });
  fireEvent.change(screen.getByLabelText('Admin Password'), {
    target: { value: 'admin123' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Enter Admin Panel' }));

  await waitFor(() => {
    expect(
      screen.getByRole('heading', { name: 'Admin Dashboard' })
    ).toBeInTheDocument();
  });
  expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /Favorites/i })).not.toBeInTheDocument();
});

test('filters photos by category and search query for signed-in user', () => {
  seedSession('user');
  renderWithRouter(['/']);

  const architectureButton = screen.getByRole('button', {
    name: 'Architecture',
  });
  fireEvent.click(architectureButton);

  expect(screen.getByText('Concrete Lightwell')).toBeInTheDocument();
  expect(screen.queryByText('Alpine Ridge at Dawn')).not.toBeInTheDocument();

  const searchInput = screen.getByLabelText(/search photos/i);
  fireEvent.change(searchInput, { target: { value: 'Lyon' } });

  expect(screen.getByText('Helix in Limestone')).toBeInTheDocument();
  expect(screen.queryByText('Concrete Lightwell')).not.toBeInTheDocument();
});

test('starts new registered user with zero favorites and updates per-user favorites', async () => {
  renderWithRouter(['/']);

  fireEvent.click(screen.getByRole('tab', { name: 'Register User' }));
  fireEvent.change(screen.getByLabelText('Full Name'), {
    target: { value: 'Rohan Das' },
  });
  fireEvent.change(screen.getByLabelText('User Email'), {
    target: { value: 'rohan@example.com' },
  });
  fireEvent.change(screen.getByLabelText('User Password'), {
    target: { value: 'secret123' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Create User & Enter' }));

  await waitFor(() => {
    expect(
      screen.getByRole('heading', { name: /Curated Frames & Light/i })
    ).toBeInTheDocument();
  });

  expect(
    screen.getByRole('link', { name: /Favorites 0/i })
  ).toBeInTheDocument();

  const favButton = screen.getByRole('button', {
    name: /Add Concrete Lightwell to favorites/i,
  });
  fireEvent.click(favButton);

  expect(
    screen.getByRole('link', { name: /Favorites 1/i })
  ).toBeInTheDocument();

  const favoritesLink = screen.getByRole('link', { name: /Favorites/i });
  fireEvent.click(favoritesLink);

  expect(
    screen.getByRole('heading', { name: /Your Favorite Frames/i })
  ).toBeInTheDocument();
  expect(screen.getByText('Concrete Lightwell')).toBeInTheDocument();
});

test('renders download options on photo detail page', async () => {
  seedSession('user');
  renderWithRouter(['/photo/alpine-mist']);

  expect(
    screen.getByRole('heading', { name: 'Alpine Ridge at Dawn' })
  ).toBeInTheDocument();
  expect(screen.getByText('Download Options')).toBeInTheDocument();

  const svgDownloadBtn = screen.getByRole('button', {
    name: /Vector Poster \(SVG\)/i,
  });
  fireEvent.click(svgDownloadBtn);

  await waitFor(() => {
    expect(
      screen.getByText(/Downloaded alpine-mist-poster\.svg/i)
    ).toBeInTheDocument();
  });
  expect(URL.createObjectURL).toHaveBeenCalled();
});

test('allows Admin to manage, view, edit, inspect photographers, and upload photos with live card preview', async () => {
  seedSession('admin');
  renderWithRouter(['/admin']);

  expect(
    screen.getByRole('heading', { name: 'Admin Dashboard' })
  ).toBeInTheDocument();
  expect(screen.getByText('Manage Photographs')).toBeInTheDocument();
  expect(
    screen.queryByRole('button', { name: /Sync Starter Set/i })
  ).not.toBeInTheDocument();

  // Click Our Photographers KPI card to view contributing photographers
  fireEvent.click(
    screen.getByRole('button', { name: /View Our Photographers/i })
  );
  expect(
    screen.getByRole('heading', { name: 'Our Photographers' })
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Close modal' }));

  // Filter dashboard by search and verify clicking SNAPSHOT refreshes/resets it
  const adminSearch = screen.getByLabelText('Search photographs');
  fireEvent.change(adminSearch, { target: { value: 'Kyoto' } });
  expect(screen.getByText(/Showing 1 of/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('link', { name: 'SNAPSHOT' }));
  expect(screen.getByLabelText('Search photographs')).toHaveValue('');

  fireEvent.change(screen.getByLabelText('Search photographs'), {
    target: { value: 'Kyoto' },
  });
  fireEvent.click(screen.getByRole('link', { name: 'Dashboard' }));
  expect(screen.getByLabelText('Search photographs')).toHaveValue('');

  // Open View modal on first item
  const viewButtons = screen.getAllByRole('button', { name: 'View' });
  fireEvent.click(viewButtons[0]);
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Close modal' }));

  // Open Edit modal and save changes
  const editButtons = screen.getAllByRole('button', { name: 'Edit' });
  fireEvent.click(editButtons[0]);
  expect(
    screen.getByRole('heading', { name: 'Edit Photograph' })
  ).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('TITLE'), {
    target: { value: 'Updated Frame Title' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  await waitFor(() => {
    expect(screen.getByText('Updated Frame Title')).toBeInTheDocument();
  });

  // Navigate to Upload page with Live Card Preview
  fireEvent.click(screen.getByRole('link', { name: '+ Add New Photo' }));
  expect(
    screen.getByRole('heading', { name: 'Upload Photograph' })
  ).toBeInTheDocument();
  expect(screen.getByText(/LIVE CARD PREVIEW/i)).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/PHOTO TITLE \*/i), {
    target: { value: 'Harbor Sunset' },
  });
  fireEvent.change(screen.getByLabelText(/PHOTOGRAPHER \*/i), {
    target: { value: 'Elena Vance' },
  });
  fireEvent.change(screen.getByLabelText(/DIRECT IMAGE URL \*/i), {
    target: { value: 'https://picsum.photos/seed/harbor-sunset/960/720' },
  });

  expect(
    screen.getByRole('heading', { name: 'Harbor Sunset' })
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Publish to Archive' }));

  await waitFor(() => {
    expect(
      screen.getByRole('heading', { name: 'Admin Dashboard' })
    ).toBeInTheDocument();
  });
  expect(screen.getByText('Harbor Sunset')).toBeInTheDocument();
});

test('toggles dynamically between light and dark themes', () => {
  renderWithRouter(['/']);

  expect(document.documentElement.getAttribute('data-theme')).toBe('light');

  const toDarkBtn = screen.getByRole('button', {
    name: /Switch to dark theme/i,
  });
  fireEvent.click(toDarkBtn);

  expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  const toLightBtn = screen.getByRole('button', {
    name: /Switch to light theme/i,
  });
  expect(toLightBtn).toBeInTheDocument();

  fireEvent.click(toLightBtn);
  expect(document.documentElement.getAttribute('data-theme')).toBe('light');
});

test('logging out from a user photo detail page and signing in as Admin redirects to Admin Dashboard', async () => {
  seedSession('user');
  renderWithRouter(['/photo/desert-dune-curve']);

  expect(
    screen.getByRole('heading', { name: 'Ochre Horizon Line' })
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
  expect(
    screen.getByRole('heading', { name: /Welcome to the Archive/i })
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole('tab', { name: 'Admin Login' }));
  fireEvent.change(screen.getByLabelText('Admin Email'), {
    target: { value: 'admin@snapshot.dev' },
  });
  fireEvent.change(screen.getByLabelText('Admin Password'), {
    target: { value: 'admin123' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Enter Admin Panel' }));

  await waitFor(() => {
    expect(
      screen.getByRole('heading', { name: 'Admin Dashboard' })
    ).toBeInTheDocument();
  });
  expect(
    screen.queryByRole('button', { name: /Add to Favorites/i })
  ).not.toBeInTheDocument();
});
