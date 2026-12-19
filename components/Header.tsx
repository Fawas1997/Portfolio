
import React, { useState, useEffect } from 'react';
import { FiSun, FiMoon, FiDownload, FiChevronDown } from 'react-icons/fi';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../LanguageContext';
import { translations } from '../translations';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

const Header: React.FC<HeaderProps> = ({ scrollContainerRef }) => {
  const { language, setLanguage } = useLanguage();
  const t = translations[language].nav;
  const [isOpen, setIsOpen] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isMobileResumeOpen, setIsMobileResumeOpen] = useState(false);
  const resumeDropdownRef = React.useRef<HTMLDivElement>(null);
  const mobileResumeRef = React.useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState(() => {
    const manual = localStorage.getItem('theme-manual');
    if (manual) return manual;
    const hour = new Date().getHours();
    return (hour >= 6 && hour < 18) ? 'light' : 'dark';
  });
  const [animationKey, setAnimationKey] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollTopRef = React.useRef(0);
  const isScrollingRef = React.useRef(false);
  const rafRef = React.useRef<number | null>(null);
  const activeSectionRef = React.useRef('hero');
  const isVisibleRef = React.useRef(true);

  const navLinks = [
    { title: t.home, id: 'hero' },
    { title: t.about, id: 'about' },
    { title: t.projects, id: 'projects' },
    { title: t.experience, id: 'experience' },
    { title: t.contact, id: 'contact' },
  ];

  const resumeOptions = [
    {
      lang: 'TH',
      label: language === 'th' ? 'ภาษาไทย' : 'Thai',
      href: '/logoprofile/Resume_Fawas_Thongkham_TH.pdf',
      flag: '/logoicon/TH.webp',
    },
    {
      lang: 'EN',
      label: 'English',
      href: '/logoprofile/Resume_Fawas_Thongkham_EN.pdf',
      flag: '/logoicon/EN.webp',
    },
  ];

  useEffect(() => {
    if (!isResumeOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (resumeDropdownRef.current && !resumeDropdownRef.current.contains(event.target as Node)) {
        setIsResumeOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsResumeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isResumeOpen]);

  useEffect(() => {
    if (!isMobileResumeOpen) return;
    const timer = setTimeout(() => {
      mobileResumeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 220);
    return () => clearTimeout(timer);
  }, [isMobileResumeOpen]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (isOpen) {
      document.documentElement.classList.add('menu-open');
      if (container) container.style.overflow = 'hidden';
    } else {
      document.documentElement.classList.remove('menu-open');
      if (container) container.style.overflow = '';
      setIsMobileResumeOpen(false);
    }
    return () => {
      document.documentElement.classList.remove('menu-open');
      if (container) container.style.overflow = '';
    };
  }, [isOpen, scrollContainerRef]);

  useEffect(() => {
    if (!isMobileResumeOpen) return;
    const timer = setTimeout(() => {
      mobileResumeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 220);
    return () => clearTimeout(timer);
  }, [isMobileResumeOpen]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // Section IDs cached to avoid re-creating array each call
    const sectionIds = ['hero', 'about', 'projects', 'experience', 'contact'];

    const processScroll = () => {
      rafRef.current = null;
      if (isScrollingRef.current) return;

      const currentScrollTop = container.scrollTop;
      const lastScrollTop = lastScrollTopRef.current;

      // Determine scroll direction and visibility — only setState when changed
      let newVisible = isVisibleRef.current;
      if (currentScrollTop > lastScrollTop && currentScrollTop > 100) {
        newVisible = false;
      } else if (currentScrollTop < lastScrollTop || currentScrollTop <= 0) {
        newVisible = true;
      }
      if (newVisible !== isVisibleRef.current) {
        isVisibleRef.current = newVisible;
        setIsVisible(newVisible);
        if (!newVisible) {
          setIsResumeOpen(false);
        }
      }

      lastScrollTopRef.current = currentScrollTop;

      // Handle active section detection
      let currentSectionId = 'hero';

      // If at the very top, always force 'hero'
      if (currentScrollTop < 150) {
        currentSectionId = 'hero';
      } else {
        for (const id of sectionIds) {
          const section = document.getElementById(id);
          if (section) {
            // Calculate true absolute offsetTop relative to the scroll container
            let offsetTop = 0;
            let el: HTMLElement | null = section;
            while (el && el !== container && el !== document.documentElement) {
              offsetTop += el.offsetTop;
              el = el.offsetParent as HTMLElement;
            }

            // If we have scrolled past this section (with a 200px offset for early activation)
            if (currentScrollTop >= offsetTop - 200) {
              currentSectionId = id;
            }
          }
        }
      }

      if ((container.clientHeight + currentScrollTop) >= container.scrollHeight - 50) {
        currentSectionId = 'contact';
      }

      // Only setState when section actually changed
      if (currentSectionId !== activeSectionRef.current) {
        activeSectionRef.current = currentSectionId;
        setActiveSection(currentSectionId);
      }

      // Scrollbar visibility
      if (currentScrollTop > 700) {
        container.classList.remove('hide-scrollbar');
      } else {
        container.classList.add('hide-scrollbar');
      }
    };

    const handleScroll = () => {
      // Throttle with requestAnimationFrame — runs at most once per frame (~16ms)
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(processScroll);
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    // Initial call to set state correctly
    processScroll();

    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    }
  }, [scrollContainerRef]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme-manual', next);
    setTheme(next);
  };

  const toggleLang = () => {
    setLanguage(language === 'th' ? 'en' : 'th');
  };

  const scrollToSection = (id: string) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // Mark as scrolling to disable header hide/show logic and active section detection
    isScrollingRef.current = true;

    const isMobile = window.innerWidth < 768;

    // Close mobile menu
    setIsOpen(false);
    setActiveSection(id);
    activeSectionRef.current = id;

    const element = id === 'hero' ? null : document.getElementById(id);

    let targetPosition = 0;
    if (element && id !== 'hero') {
      let offsetTop = 0;
      let el: HTMLElement | null = element;
      while (el && el !== container && el !== document.documentElement) {
        offsetTop += el.offsetTop;
        el = el.offsetParent as HTMLElement;
      }
      // Experience needs a small offset to perfectly match the 'About Me' visual gap
      const headerOffset = id === 'experience' ? (isMobile ? 30 : 40) : 0;
      targetPosition = Math.max(0, offsetTop - headerOffset);
    }

    const startPosition = container.scrollTop;
    const distance = targetPosition - startPosition;

    // If already at target, skip animation
    if (Math.abs(distance) < 2) {
      isScrollingRef.current = false;
      return;
    }

    // Snappy duration: shorter and capped at 800ms
    const duration = Math.min(Math.abs(distance) * 0.3 + 300, 800);

    let start: number | null = null;

    function easeInOutCubic(t: number, b: number, c: number, d: number) {
      t /= d / 2;
      if (t < 1) return c / 2 * t * t * t + b;
      t -= 2;
      return c / 2 * (t * t * t + 2) + b;
    }

    const animation = (currentTime: number) => {
      if (start === null) start = currentTime;
      const timeElapsed = currentTime - start;
      const run = easeInOutCubic(timeElapsed, startPosition, distance, duration);

      container.scrollTo(0, run);

      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      } else {
        container.scrollTo(0, targetPosition);
        // Small delay before re-enabling scroll detection to avoid jumpy behavior
        setTimeout(() => {
          isScrollingRef.current = false;
        }, 100);
      }
    };

    // On mobile, wait for the menu closing animation to finish slightly before scrolling
    // to avoid heavy CPU usage causing stutter
    const delay = isMobile ? 300 : 0;

    if (delay > 0) {
      setTimeout(() => {
        requestAnimationFrame(animation);
      }, delay);
    } else {
      requestAnimationFrame(animation);
    }
  };

  return (
    <>
      <header className={`fixed top-0 left-0 w-full z-50 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 shadow-sm transition-transform duration-500 md:duration-400 ease-out will-change-transform ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="container mx-auto px-6 md:px-12 flex justify-between items-center py-2 md:py-4">
          <div
            key={animationKey}
            className={`text-2xl font-bold text-gray-900 dark:text-white cursor-pointer animate-typewriter relative ${isOpen ? 'z-30' : 'z-10'}`}
            onClick={() => scrollToSection('hero')}>
            <span className="text-blue-600 dark:text-blue-400">{t.portfolio.slice(0, 4)}</span>{t.portfolio.slice(4)}
          </div>
          <div className="flex items-center">
            <nav className="hidden md:flex space-x-6 items-center">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className={`transition-colors duration-300 font-medium relative group ${activeSection === link.id
                    ? 'text-blue-500 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-300 hover:text-blue-500 dark:hover:text-blue-400'
                    }`}
                >
                  {link.title}
                  <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-blue-500 dark:bg-blue-400 transition-transform duration-300 origin-center group-hover:scale-x-100 ${activeSection === link.id ? 'scale-x-100' : 'scale-x-0'
                    }`}></span>
                </button>
              ))}
              <div className="relative ml-4" ref={resumeDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsResumeOpen((prev) => !prev)}
                  aria-expanded={isResumeOpen}
                  aria-haspopup="menu"
                  className="group flex items-center gap-2 px-5 py-2.5 bg-gradient-to-b from-blue-500 to-blue-700 text-white text-sm font-bold rounded-full shadow-[0_4px_0_#1e3a8a] hover:shadow-[0_6px_0_#1e3a8a] active:shadow-[0_1px_0_#1e3a8a] hover:-translate-y-0.5 active:translate-y-1 transition-all duration-200 cursor-pointer"
                >
                  <span className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)] flex items-center gap-2">
                    <FiDownload size={16} />
                    {t.resume}
                    <FiChevronDown
                      size={15}
                      className={`transition-transform duration-200 ${isResumeOpen ? 'rotate-180' : ''}`}
                    />
                  </span>
                </button>

                <AnimatePresence>
                  {isResumeOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.96 }}
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                      role="menu"
                      className="absolute right-0 mt-3 w-48 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-xl p-1.5 z-50"
                    >
                      {resumeOptions.map((option) => (
                        <a
                          key={option.lang}
                          href={option.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          role="menuitem"
                          onClick={() => setIsResumeOpen(false)}
                          className="group/item flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors duration-150"
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={option.flag}
                              alt={option.lang}
                              className="w-7 h-7 rounded-full object-cover shadow-sm"
                              referrerPolicy="no-referrer"
                            />
                            <div className="flex flex-col leading-tight">
                              <span className="text-sm font-bold text-gray-800 dark:text-gray-100">
                                {option.lang}
                              </span>
                              <span className="text-[11px] text-gray-500 dark:text-gray-400">
                                {option.label}
                              </span>
                            </div>
                          </div>
                          <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shadow flex-shrink-0 transition-transform duration-150 group-hover/item:translate-y-0.5">
                            <FiDownload size={12} />
                          </span>
                        </a>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <ThemeToggle theme={theme} toggleTheme={toggleTheme} className="ml-4" />
              <button
                onClick={toggleLang}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-300 ml-4 border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                aria-label="Toggle language"
              >
                <img
                  src={language === 'th' ? '/logoicon/TH.webp' : '/logoicon/EN.webp'}
                  alt={language.toUpperCase()}
                  className="w-12 h-12 rounded-full object-cover shadow-md"
                  referrerPolicy="no-referrer"
                />
                <span className="text-sm font-bold text-gray-700 dark:text-gray-300 min-w-[24px]">{language.toUpperCase()}</span>
              </button>
            </nav>
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative z-[60] w-10 h-10 flex flex-col justify-center items-center focus:outline-none"
                aria-label={isOpen ? "Close menu" : "Open menu"}
              >
                <motion.span
                  animate={isOpen ? { rotate: 45, y: 10 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="block w-8 h-1 bg-blue-600 dark:bg-white mb-1.5 rounded-full"
                />
                <motion.span
                  animate={isOpen ? { opacity: 0, x: 20 } : { opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                  className="block w-8 h-1 bg-blue-600 dark:bg-white mb-1.5 rounded-full"
                />
                <motion.span
                  animate={isOpen ? { rotate: -45, y: -10 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="block w-8 h-1 bg-blue-600 dark:bg-white rounded-full"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {isOpen && (
            <>
              {/* Transparent Backdrop to maintain click-to-close functionality */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsOpen(false)}
                className="fixed inset-0 bg-transparent z-40 md:hidden"
              />

              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="md:hidden fixed top-0 right-0 h-[100dvh] w-[75%] max-w-[320px] bg-white dark:bg-gray-900 z-50 shadow-2xl flex flex-col pt-16"
              >
                <nav className="flex flex-col items-center flex-1 py-2 px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {navLinks.map((link, index) => (
                    <motion.button
                      key={link.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + index * 0.05 }}
                      onClick={() => scrollToSection(link.id)}
                      className={`py-3 text-lg w-full font-bold transition-colors duration-300 text-center border-b border-gray-100 dark:border-gray-800 last:border-none ${activeSection === link.id
                        ? 'text-blue-500 dark:text-blue-400'
                        : 'text-gray-600 dark:text-gray-300 hover:text-blue-500 dark:hover:text-blue-400'
                        }`}
                    >
                      {link.title}
                    </motion.button>
                  ))}

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center justify-center gap-8 mt-5 mb-5 w-full"
                  >
                    <div className="flex flex-col items-center gap-2.5">
                      <ThemeToggle
                        theme={theme}
                        toggleTheme={() => {
                          toggleTheme();
                          setTimeout(() => setIsOpen(false), 100);
                        }}
                      />
                      <span className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 drop-shadow-sm">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                    </div>

                    <button
                      onClick={() => {
                        toggleLang();
                        setTimeout(() => setIsOpen(false), 100);
                      }}
                      className="flex flex-col items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-blue-500 transition-colors duration-300"
                      aria-label="Toggle language"
                    >
                      <div className="p-1 rounded-2xl bg-gray-50 dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700">
                        <img
                          src={language === 'th' ? '/logoicon/TH.webp' : '/logoicon/EN.webp'}
                          alt={language.toUpperCase()}
                          className="w-11 h-11 rounded-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider">{language.toUpperCase()}</span>
                    </button>
                  </motion.div>

                  <motion.div
                    ref={mobileResumeRef}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="w-full flex flex-col items-center pb-4 gap-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => setIsMobileResumeOpen((prev) => !prev)}
                      aria-expanded={isMobileResumeOpen}
                      className="group w-full max-w-[260px] flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-b from-blue-500 to-blue-700 text-white font-bold rounded-full shadow-[0_5px_0_#1e3a8a] hover:shadow-[0_6px_0_#1e3a8a] active:shadow-[0_1px_0_#1e3a8a] hover:-translate-y-0.5 active:translate-y-1 transition-all duration-200"
                    >
                      <span className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.3)] flex items-center gap-2">
                        <FiDownload size={18} />
                        {t.resume}
                        <FiChevronDown
                          size={18}
                          className={`transition-transform duration-200 ${isMobileResumeOpen ? 'rotate-180' : ''}`}
                        />
                      </span>
                    </button>

                    <AnimatePresence>
                      {isMobileResumeOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0, y: -4 }}
                          animate={{ opacity: 1, height: 'auto', y: 0 }}
                          exit={{ opacity: 0, height: 0, y: -4 }}
                          transition={{ duration: 0.2, ease: 'easeOut' }}
                          className="w-full max-w-[260px] overflow-hidden"
                        >
                          <div className="grid grid-cols-2 gap-2.5 pt-1.5">
                            {resumeOptions.map((option) => (
                              <a
                                key={option.lang}
                                href={option.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                                onClick={() => {
                                  setIsMobileResumeOpen(false);
                                  setIsOpen(false);
                                }}
                                className="flex flex-col items-center justify-center gap-1.5 px-3 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800/90 border border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-500/10 hover:border-blue-300 dark:hover:border-blue-500/40 active:scale-[0.97] transition-all duration-150"
                              >
                                <div className="relative">
                                  <img
                                    src={option.flag}
                                    alt={option.lang}
                                    className="w-9 h-9 rounded-full object-cover shadow-sm"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shadow">
                                    <FiDownload size={9} />
                                  </span>
                                </div>
                                <div className="flex flex-col items-center leading-tight">
                                  <span className="text-sm font-bold text-gray-800 dark:text-gray-100">
                                    {option.lang}
                                  </span>
                                  <span className="text-[11px] text-gray-500 dark:text-gray-400">
                                    {option.label}
                                  </span>
                                </div>
                              </a>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </nav>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};

export default Header;
