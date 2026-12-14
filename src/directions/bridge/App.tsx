import { useReveals } from '@mono/ui/kit'
import Demo from './sections/Demo'
import Flow from './sections/Flow'
import Footer from './sections/Footer'
import Header from './sections/Header'
import Hero from './sections/Hero'
import Problem from './sections/Problem'
import WhyUs from './sections/WhyUs'

/*
  The founder's order, each point made once: the offer (hero), proof and the problem,
  how Aventis is different (How it works), the side-by-side comparison (Why Aventis),
  and one call to action (Get started).
*/
export default function App() {
  useReveals()
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Problem />
        <Flow />
        <WhyUs />
        <Demo />
      </main>
      <Footer />
    </>
  )
}
