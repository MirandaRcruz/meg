import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Sidebar from './components/Sidebar'
import AlertBanner from './components/AlertBanner'
import Dashboard from './pages/Dashboard'
import Configuration from './pages/Configuration'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="flex min-h-screen bg-slate-950">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/config" element={<Configuration />} />
            </Routes>
          </div>
        </div>
        <AlertBanner />
      </BrowserRouter>
    </AppProvider>
  )
}
