import type { Metadata } from 'next'
import './globals.css'

export const metadata = {
  title: "Rubiks Cube 3D",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
