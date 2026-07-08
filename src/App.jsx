import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'

// Pages
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Farms from './pages/Farms.jsx'
import Crops from './pages/Crops.jsx'
import WaterPlanner from './pages/WaterPlanner.jsx'
import FertilizerPlanner from './pages/FertilizerPlanner.jsx'
import Analytics from './pages/Analytics.jsx'
import AIAdvisor from './pages/AIAdvisor.jsx'
import VisionAI from './pages/VisionAI.jsx'
import Settings from './pages/Settings.jsx'
import CropTimeline from './pages/CropTimeline.jsx'
import Water from './pages/Water.jsx'

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/farms" element={<Farms />} />
        <Route path="/crops" element={<Crops />} />
         <Route path="/water" element={<Water/>} />
        <Route path="/water-planner" element={<WaterPlanner />} />
        <Route path="/fertilizer-planner" element={<FertilizerPlanner />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/ai-advisor" element={<AIAdvisor />} />
        <Route path="/vision-ai" element={<VisionAI />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/crop-timeline" element={<CropTimeline />} />
      </Routes>
    </AuthProvider>
  )
}

export default App