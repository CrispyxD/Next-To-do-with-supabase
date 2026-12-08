import "./globals.css";

export const metadata = {
  title: "Dayleaf | Shared task list",
  description: "A shared to-do list for everyday tasks.",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
