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
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-sky-200 border-t-sky-600 rounded-full animate-spin" />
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
