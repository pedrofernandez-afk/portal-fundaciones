import { Young_Serif, Figtree } from 'next/font/google';
import './globals.css';

const serif = Young_Serif({ weight: '400', subsets: ['latin'], variable: '--serif' });
const sans = Figtree({ subsets: ['latin'], variable: '--sans' });

export const metadata = { title: 'Rosas Solidarias · Sant Jordi' };
export default function Layout({ children }) {
  return (
    <html lang="es" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <div className="brand"><div className="wrap"><b>Rosas Solidarias · Sant Jordi 2027</b></div></div>
        {children}
      </body>
    </html>
  );
}
