
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

interface NavLink {
  name: string;
  href: string;
}

export default function Navbar() {      //De https://flowbite.com/docs/components/navbar/
  const pathname = usePathname();

  const links: NavLink[] = [
    { name: "Daily", href: "/daily" },
    { name: "Endless", href: "/endless" },
  ];

  return (
    <nav className="fixed top-0 z-40 w-full">
      <div className="mx-auto flex max-w-screen-xl flex-wrap items-center justify-between p-4">

        {/* Logo, para cambiar */}
        <Link href="/" className="flex items-center space-x-3">
          <img
            src="/icono.png"
            className="h-7"
            alt="Logo"
            style={{width:'40px', height: 'auto'}}
          />

          <span className="text-xl font-semibold text-neutral-900">
            UnPeine
          </span>
        </Link>

        {/* Navegación */}
        <div
          id="navbar-menu"
          className={`block w-full md:block md:w-auto`}
        >
          <ul className="mt-4 flex flex-col rounded-lg border border-neutral-100 bg-neutral-50 p-4 font-medium md:mt-0 md:flex-row md:space-x-8 md:border-0 md:bg-white md:p-0">
            {links.map((link) => (
              <li key={link.name}>
                <Link href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={`block pb-1 px-2 ${
                    pathname === link.href
                      ? "text-neutral-900 border-b-3 border-black"
                      : "text-neutral-400 hover:text-neutral-900"
                  }`}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </nav>
  );
}
