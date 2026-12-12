import { Routes, Route, useParams } from 'react-router-dom'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/components.css'
import './styles/specimen.css'
import './styles/tester.css'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import TypefacesIndex from './pages/TypefacesIndex.jsx'
import FamilyPage from './pages/FamilyPage.jsx'
import TesterPage from './pages/TesterPage.jsx'
import About from './pages/About.jsx'
import Process from './pages/Process.jsx'
import Custom from './pages/Custom.jsx'
import Licensing from './pages/Licensing.jsx'
import Journal from './pages/Journal.jsx'
import JournalPiece from './pages/JournalPiece.jsx'
import Trials from './pages/Trials.jsx'
import Contact from './pages/Contact.jsx'
import { Legal, Privacy } from './pages/Legal.jsx'
import Search from './pages/Search.jsx'
import NotFound from './pages/NotFound.jsx'

function Family() {
  const { slug, page = 'specimen' } = useParams()
  return <FamilyPage slug={slug} page={page} />
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="typefaces" element={<TypefacesIndex />} />
        <Route path="typefaces/:slug" element={<Family />} />
        <Route path="typefaces/:slug/:page" element={<Family />} />
        <Route path="tester" element={<TesterPage />} />
        <Route path="about" element={<About />} />
        <Route path="process" element={<Process />} />
        <Route path="custom" element={<Custom />} />
        <Route path="licensing" element={<Licensing />} />
        <Route path="journal" element={<Journal />} />
        <Route path="journal/:slug" element={<JournalPiece />} />
        <Route path="trials" element={<Trials />} />
        <Route path="contact" element={<Contact />} />
        <Route path="legal" element={<Legal />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="search" element={<Search />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
