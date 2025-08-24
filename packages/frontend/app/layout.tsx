import './globals.css';
import { Inter } from 'next/font/google';
import { ReactQueryProvider } from '../components/react-query-provider';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Book Tracker',
  description: 'Keep a simple list of books you own or want to read.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="antialiased">
      <body className={`${inter.className} bg-[var(--page-bg)] text-[var(--text)]`}> 
        <ReactQueryProvider>{children}</ReactQueryProvider>
      </body>
    </html>
  );
}
