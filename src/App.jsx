import Header from './components/Header'
import ArmSimulator from './components/ArmSimulator'
import Abstract from './components/Abstract'
import MechanicalDesign from './components/MechanicalDesign'
import ControlSystems from './components/ControlSystems'
import Development from './components/Development'
import TeamDocs from './components/TeamDocs'
import Footer from './components/Footer'

export default function App() {
  return (
    <>
      <a
        href="#simulator"
        className="sr-only z-[60] bg-neon px-4 py-2 font-mono text-navy-950 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to simulator
      </a>
      <Header />
      <main>
        <ArmSimulator />
        <Abstract />
        <MechanicalDesign />
        <ControlSystems />
        <Development />
        <TeamDocs />
      </main>
      <Footer />
    </>
  )
}
