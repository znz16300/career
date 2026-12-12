import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import EventsPage from './pages/EventsPage'
import SectionPage from './pages/SectionPage'
import SelfPage from './pages/SelfPage'
import TestPage from './pages/TestPage'
import ContentPageView from './pages/ContentPageView'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="self" element={<SelfPage />} />
        <Route path="self/:testId" element={<TestPage />} />
        <Route path=":sectionId" element={<SectionPage />} />
        <Route path=":sectionId/:pageId" element={<ContentPageView />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
