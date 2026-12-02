import { render, screen } from '@testing-library/react';
import Home from '@/app/page';

describe('Home Page', () => {
  it('отображает стартовый контент Next.js', () => {
    render(<Home />);
    
    // Проверяем наличие любого заголовка или ссылки на стартовой странице
    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
  });
});
