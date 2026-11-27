import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TrendingUp, Database, Globe, Award, MapPin, GraduationCap, Briefcase, ChevronDown, FileText, Briefcase as ProjectsIcon } from 'lucide-react';
import AboutEffects from '../components/AboutEffects';

gsap.registerPlugin(ScrollTrigger);

const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(titleRef.current,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: titleRef.current,
            start: 'top 85%',
            toggleActions: 'play none none reverse'
          }
        }
      );

      gsap.fromTo(leftRef.current,
        { x: -50, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: leftRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse'
          }
        }
      );

      gsap.fromTo(rightRef.current,
        { x: 50, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.8,
          delay: 0.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: rightRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse'
          }
        }
      );

      const stats = statsRef.current?.querySelectorAll('.stat-item');
      if (stats) {
        gsap.fromTo(stats,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: statsRef.current,
              start: 'top 85%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="py-24 md:py-32 bg-gray-50/80 backdrop-blur-sm relative overflow-hidden"
    >
      {/* Blue Professional Effects */}
      <AboutEffects />
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 bg-gray-100 text-gray-600 text-sm font-medium rounded-full mb-4">
            Get to know me
          </span>
          <h2 id="about-heading" ref={titleRef} className="text-4xl md:text-5xl font-bold text-gray-900">
            About Šimon Havlík
          </h2>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start mb-20">
          {/* Left Column - Text */}
          <div ref={leftRef}>
            <h3 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-6 leading-tight">
              Financial analyst and economics student focused on <span className="text-blue-600">valuation</span> and <span className="text-blue-600">equity research</span>
            </h3>

            <div className="space-y-4 text-gray-600 leading-relaxed">
              <p>
                I study economics at VŠE Prague, where I'm in the top 10% of my class. I was admitted through a placement in the national competition for the best high school thesis in economics.
              </p>
              <p>
                At Klub Investorů I work as a financial analyst. I've written more than 20 equity analyses and investment presentations using DCF, sum-of-the-parts and comparable company analysis, and I'm the valuation lead for our team in the CFA Institute Research Challenge. I also built the club's portfolio platform and my own portfolio optimizer.
              </p>
              <p>
                Many of my analyses cover Chinese companies, among them Bilibili, Chagee and Tencent. I spent a semester at Xi'an Jiaotong-Liverpool University in Suzhou and two summers learning Mandarin in Beijing and Shanghai, and I hold HSK 3.
              </p>
            </div>

            {/* Quick Info */}
            <div className="flex flex-wrap gap-4 mt-8">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <MapPin className="w-4 h-4" />
                <span>Prague, Czech Republic</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <GraduationCap className="w-4 h-4" />
                <span>VŠE Prague · top 10% of class</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Briefcase className="w-4 h-4" />
                <span>Klub Investorů</span>
              </div>
            </div>

            {/* Quick Navigation Links - Stacked */}
            <div className="mt-6 flex flex-col gap-3">
              {/* Projects Link */}
              <button
                onClick={() => {
                  const section = document.getElementById('projects');
                  if (section) {
                    const start = window.scrollY;
                    const target = section.getBoundingClientRect().top + window.scrollY;
                    const distance = target - start;
                    const duration = 4000;
                    const startTime = performance.now();
                    
                    const easeInOutCubic = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
                    
                    const animate = (currentTime: number) => {
                      const elapsed = currentTime - startTime;
                      const progress = Math.min(elapsed / duration, 1);
                      const eased = easeInOutCubic(progress);
                      
                      window.scrollTo(0, start + distance * eased);
                      
                      if (progress < 1) {
                        requestAnimationFrame(animate);
                      }
                    };
                    
                    requestAnimationFrame(animate);
                  }
                }}
                className="group inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
              >
                <span className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                  <ProjectsIcon className="w-4 h-4 text-white" />
                  <span className="absolute inset-0 rounded-full bg-cyan-400 animate-ping opacity-30" />
                </span>
                <span className="font-medium">View My Projects</span>
                <ChevronDown className="w-4 h-4 animate-bounce" />
              </button>

              {/* Analyses Link */}
              <button
                onClick={() => {
                  const section = document.getElementById('analyses');
                  if (section) {
                    const start = window.scrollY;
                    const target = section.getBoundingClientRect().top + window.scrollY;
                    const distance = target - start;
                    const duration = 4000;
                    const startTime = performance.now();
                    
                    const easeInOutCubic = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
                    
                    const animate = (currentTime: number) => {
                      const elapsed = currentTime - startTime;
                      const progress = Math.min(elapsed / duration, 1);
                      const eased = easeInOutCubic(progress);
                      
                      window.scrollTo(0, start + distance * eased);
                      
                      if (progress < 1) {
                        requestAnimationFrame(animate);
                      }
                    };
                    
                    requestAnimationFrame(animate);
                  }
                }}
                className="group inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
              >
                <span className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                  <FileText className="w-4 h-4 text-white" />
                  <span className="absolute inset-0 rounded-full bg-amber-400 animate-ping opacity-30" />
                </span>
                <span className="font-medium">See My Analyses</span>
                <ChevronDown className="w-4 h-4 animate-bounce" />
              </button>
            </div>
          </div>

          {/* Right Column - Image & Highlights */}
          <div ref={rightRef} className="space-y-6">
            {/* Portrait */}
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 aspect-[4/3]">
              <img
                src="./images/about-portrait.webp"
                alt="Šimon Havlík – Financial Analyst, VŠE Prague, Klub Investorů"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <p className="text-white font-medium text-lg">Šimon Havlík</p>
                <p className="text-white/80 text-sm">Investment Analyst & Economics Student</p>
              </div>
            </div>

            {/* Highlight Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="premium-gloss p-5 bg-gradient-to-br from-red-50 to-red-100/50 rounded-2xl border border-red-100 transition-all duration-300">
                <TrendingUp className="w-6 h-6 text-red-600 mb-3" />
                <h4 className="font-semibold text-gray-900 mb-1">Investment Analysis</h4>
                <p className="text-sm text-gray-500">DCF, multiples, equity research</p>
              </div>
              <div className="premium-gloss p-5 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-2xl border border-blue-100 transition-all duration-300">
                <Database className="w-6 h-6 text-blue-600 mb-3" />
                <h4 className="font-semibold text-gray-900 mb-1">Data Science</h4>
                <p className="text-sm text-gray-500">Python, SQL, R, ML</p>
              </div>
              <div className="premium-gloss p-5 bg-gradient-to-br from-green-50 to-green-100/50 rounded-2xl border border-green-100 transition-all duration-300">
                <Globe className="w-6 h-6 text-green-600 mb-3" />
                <h4 className="font-semibold text-gray-900 mb-1">Asia-Pacific</h4>
                <p className="text-sm text-gray-500">China markets, Mandarin HSK3</p>
              </div>
              <div className="premium-gloss p-5 bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-2xl border border-purple-100 transition-all duration-300">
                <Award className="w-6 h-6 text-purple-600 mb-3" />
                <h4 className="font-semibold text-gray-900 mb-1">Recognition</h4>
                <p className="text-sm text-gray-500">National thesis winner</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div ref={statsRef} className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-12 border-t border-gray-100">
          <div className="stat-item text-center">
            <p className="text-4xl font-bold text-gray-900 mb-1">20+</p>
            <p className="text-sm text-gray-500">Stock Analyses</p>
          </div>
          <div className="stat-item text-center">
            <p className="text-4xl font-bold text-gray-900 mb-1">HSK3</p>
            <p className="text-sm text-gray-500">Mandarin Level</p>
          </div>
          <div className="stat-item text-center">
            <p className="text-4xl font-bold text-gray-900 mb-1">5+</p>
            <p className="text-sm text-gray-500">Tech Stack</p>
          </div>
          <div className="stat-item text-center">
            <p className="text-4xl font-bold text-gray-900 mb-1">Top 10%</p>
            <p className="text-sm text-gray-500">Class Standing</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
