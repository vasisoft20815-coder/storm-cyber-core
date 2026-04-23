import * as Icons from 'lucide-react';

const NAV_LINKS = [
  { label: 'Report Issue', href: '/#issues' },
  { label: 'Help', href: '/#help' },
];

const VERSION = 'v1.0.0';

export default function Footer() {
  return (
    <footer className="print:hidden fixed bottom-0 left-0 right-0 z-10 bg-indigo-950/95 backdrop-blur-sm border-t border-indigo-800/40">
      <div className="max-w-screen-xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-xs font-inter font-medium text-indigo-400 tracking-wide select-none">
            {VERSION}
          </span>
          <span className="hidden sm:inline-block w-px h-3 bg-indigo-700/60" />
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-inter text-indigo-300/70 select-none">
            <Icons.TableProperties size={12} className="text-indigo-400/80" />
            attendance-register-ignite
          </span>
        </div>

        <span className="text-xs font-inter text-indigo-200/60 select-none hidden md:block">
          &copy; {new Date().getFullYear()} Attendance Register Ignite. All rights reserved.
        </span>

        <nav className="flex items-center gap-1" aria-label="Footer navigation">
          {NAV_LINKS.map((link, index) => (
            <span key={link.href} className="flex items-center gap-1">
              {index > 0 && (
                <span className="w-px h-3 bg-indigo-700/60 mx-1" />
              )}
              <a
                href={link.href}
                className="text-xs font-inter font-medium text-indigo-300/80 hover:text-white underline-offset-2 hover:underline transition-colors duration-200 px-1 py-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60"
              >
                {link.label}
              </a>
            </span>
          ))}
        </nav>
      </div>
    </footer>
  );
}
