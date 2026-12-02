import { useState } from 'react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import { motion } from 'framer-motion'
import ThemeToggle from './ThemeToggle'

const navigation = [
  { name: 'Building', href: '/#building' },
  { name: 'Writing', href: '/#writing' },
  { name: 'Hobbies', href: '/dashboard/' },
  { name: 'Pro ↗', href: 'https://adaptive-online.com', target: '_blank', rel: 'noopener noreferrer' },
]

const Brand = () => (
  <span className="font-mono text-lg font-medium tracking-tight text-gray-900 dark:text-white">
    neil<span className="text-primary">.</span>taggart
    <span className="text-primary animate-blink">_</span>
  </span>
)

const springAnimation = {
  whileHover: { scale: 1.05 },
  transition: { type: "spring", stiffness: 400, damping: 10 }
}

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleNavClick = (e, href) => {
    // Smooth-scroll only when the section is on this page; otherwise
    // (e.g. from /dashboard) let the browser navigate to /#section.
    if (href.startsWith('/#')) {
      const target = document.getElementById(href.substring(2))
      if (!target) return
      e.preventDefault()
      target.scrollIntoView({ behavior: 'smooth' })
      setMobileMenuOpen(false)
    }
  }

  const NavLink = ({ href, name, className, onClick, ...rest }) => (
    <a
      href={href}
      onClick={(e) => {
        handleNavClick(e, href)
        onClick?.()
      }}
      className={className}
      {...rest}
    >
      {name}
    </a>
  )

  return (
    <>
    <header className="bg-white/80 dark:bg-dark/80 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 transition-colors duration-300">
      <nav className="mx-auto w-full max-w-6xl px-5" aria-label="Global">
        <div className="flex items-center justify-between py-4">
          {/* Brand */}
          <div className="flex lg:flex-1">
            <a href="/" className="flex items-center">
              <motion.span {...springAnimation}>
                <Brand />
              </motion.span>
            </a>
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden">
            <button
              type="button"
              className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-700 dark:text-gray-200"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="sr-only">Open main menu</span>
              <Bars3Icon className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          {/* Desktop navigation */}
          <div className="hidden lg:flex lg:gap-x-10 items-center">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                {...item}
                className="font-mono text-sm leading-6 text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition-colors"
              />
            ))}
            <ThemeToggle />
          </div>
        </div>
      </nav>
    </header>

      {/* Mobile menu: rendered outside <header>, whose backdrop-filter would
          otherwise become the containing block and clip this fixed overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true">
          {/* Background overlay */}
          <div 
            className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity" 
            aria-hidden="true" 
            onClick={() => setMobileMenuOpen(false)} 
          />
          
          {/* Menu panel */}
          <div className="fixed inset-y-0 right-0 z-[101] w-full overflow-y-auto bg-white dark:bg-dark px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10 shadow-xl">
            <div className="flex items-center justify-between">
              <a href="/" className="-m-1.5 p-1.5" onClick={() => setMobileMenuOpen(false)}>
                <Brand />
              </a>
              <button
                type="button"
                className="-m-2.5 rounded-md p-2.5 text-gray-700 dark:text-gray-200"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="sr-only">Close menu</span>
                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 flow-root">
              <div className="-my-6 divide-y divide-gray-500/10">
                <div className="space-y-2 py-6">
                  {navigation.map((item) => (
                    <NavLink
                      key={item.name}
                      {...item}
                      onClick={() => setMobileMenuOpen(false)}
                      className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800"
                    />
                  ))}
                </div>
                <div className="py-6">
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
