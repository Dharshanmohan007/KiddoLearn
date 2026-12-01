import { useEffect } from "react";
import { Navigate } from "react-router-dom";

import AboutUs from "../components/Landing/AboutUs.jsx";
import WhyChoose1 from "../components/Landing/WhyChoose1.jsx";
import Courses from "../components/Landing/Courses.jsx";
import Cta from "../components/Landing/Cta.jsx";
import Faq from "../components/Landing/Faq.jsx";
import Footer from "../components/Landing/Footer.jsx";
import Testimonial from "../components/Landing/Testimonial.jsx";
import Test from "../components/Landing/test.jsx";
import Hero from "../components/Landing/Hero.jsx";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function LandingPage() {
  const { user, token, loading, getRoleDashboardPath } = useAuth();
  const { theme } = useTheme();

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = "light";
    return () => {
      root.dataset.theme = theme;
    };
  }, [theme]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f2f2f2] px-4">
        <div className="relative flex items-center justify-center">
          <div className="h-14 w-14 rounded-full border-[3px] border-[#ff5a2a]/20 border-t-[#ff5a2a] animate-spin" />
          <svg
            viewBox="0 0 32 20"
            className="absolute h-3.5 w-5 text-[#ff5a2a]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M0 20V9a7 7 0 0 1 14 0v11h-5V9a2 2 0 0 0-4 0v11H0Zm18 0V9a7 7 0 0 1 14 0v11h-5V9a2 2 0 0 0-4 0v11h-5Z" />
          </svg>
        </div>
      </div>
    );
  }

  if (token && user) {
    return <Navigate to={getRoleDashboardPath(user)} replace />;
  }

  return (
    <>
    <div className="w-full overflow-x-clip">
      {/* <Hero/> */}
      <Test/>
      <AboutUs/>
      <WhyChoose1/>
      <Courses/>
      <Cta/>
      <Testimonial/>
      <Faq/>
      <Footer/>
    </div>
  
  </>
  )
}
