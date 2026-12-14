import Calculator from './components/Calculator'
import Header from './components/Header'
import Hero from './components/Hero'
import HowItWorks from './components/HowItWorks'
import { Demo, Footer, Integrations, Questions, Security } from './components/Sections'
import WireRace from './components/WireRace'
import { usePageMotion } from './lib/motion'

export default function App() {
  usePageMotion()

  return (
    <>
      <Header />
      <main>
        <Hero />
        <WireRace />
        <HowItWorks />
        <Calculator />
        <Security />
        <Integrations />
        <Questions />
        <Demo />
      </main>
      <Footer />
    </>
  )
}
