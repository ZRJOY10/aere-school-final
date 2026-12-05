import Header from "@/components/shared/header"
import HeroSection from "@/components/home/hero-section"
import EventsNavigationSection from "@/components/shared/events-navigation-section"
import WelcomeVideoSection from "@/components/home/welcome-video-section"
import NoticeSection from "@/components/home/notice-section"
import NoticeMarquee from "@/components/home/notice-marquee"
import GallerySection from "@/components/home/gallery-sectionn"
import NewsSection from "@/components/home/news-section"
import AchievementsSection from "@/components/home/achievements-section"
import ContactSection from "@/components/home/contact-section"
import TeachersSection from "@/components/home/teachers-section"
import Footer from "@/components/shared/footer"
import ResultsSection from "@/components/home/results-section"
import AnnouncementPopup from "@/components/home/announcement-popup"
import { getContent, visible } from "@/lib/content/store"

export default async function Home() {
  const [site, hero, notices, events, videos, results] = await Promise.all([
    getContent("site"),
    getContent("hero"),
    getContent("notices"),
    getContent("events"),
    getContent("videos"),
    getContent("results"),
  ])
  const visibleNotices = visible(notices.notices)

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <NoticeMarquee notices={visibleNotices} />
      <HeroSection hero={hero} />
      <ResultsSection results={results} />
      <WelcomeVideoSection videos={visible(videos.videos)} title={site.welcomeTitle} text={site.welcomeText} />      
      {/* <TeachersSection /> */}
      <EventsNavigationSection events={visible(events.events)} site={site} />
      <GallerySection />
      <NoticeSection notices={visibleNotices} />
      {/* <NewsSection /> */}
      {/* <AchievementsSection /> */}
      <ContactSection />
      <Footer />
      {site.announcementShow && site.announcementTitle && (
        <AnnouncementPopup
          title={site.announcementTitle}
          text={site.announcementText}
          linkLabel={site.announcementLinkLabel}
          link={site.announcementLink}
        />
      )}
    </div>
  )
}
