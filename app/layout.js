import './globals.css';
export const metadata = { title: 'Pètals Solidaris · Pedidos Sant Jordi' };
export default function Layout({ children }) {
  return (
    <html lang="es">
      <body>
        <header><div className="wrap"><b>Pètals Solidaris</b> · Sant Jordi 2027</div></header>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
