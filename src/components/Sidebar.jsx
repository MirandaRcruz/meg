import { NavLink } from 'react-router-dom'
import {
  RiPlantFill,
  RiDashboardFill,
  RiSettings3Fill,
  RiWifiLine,
  RiWifiOffLine,
  RiLoader4Fill,
} from 'react-icons/ri'
import { useApp } from '../context/AppContext'

const navItems = [
  { to: '/', icon: RiDashboardFill, label: 'Dashboard' },
  { to: '/config', icon: RiSettings3Fill, label: 'Configuración' },
]

export default function Sidebar() {
  const { connected, connecting, connect, disconnect, portInfo } = useApp()

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-slate-900 border-r border-slate-800">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-green-600 flex items-center justify-center shadow-lg">
          <RiPlantFill className="text-white text-lg" />
        </div>
        <div>
          <p className="font-bold text-white text-sm leading-tight">GreenHouse</p>
          <p className="text-slate-500 text-xs">Monitor v1.0</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 border border-transparent ${
                isActive
                  ? 'bg-green-500/10 border-green-500/20 text-green-400'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`
            }
          >
            <Icon className="text-lg" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Connection status */}
      <div className="px-3 pb-4">
        <div className={`rounded-xl p-3 border ${connected ? 'bg-green-500/5 border-green-500/20' : 'bg-slate-800/50 border-slate-700'}`}>
          <div className="flex items-center gap-2 mb-2">
            {connecting ? (
              <RiLoader4Fill className="text-amber-400 text-base animate-spin" />
            ) : connected ? (
              <RiWifiLine className="text-green-400 text-base" />
            ) : (
              <RiWifiOffLine className="text-slate-500 text-base" />
            )}
            <span className={`text-xs font-semibold ${connected ? 'text-green-400' : 'text-slate-400'}`}>
              {connecting ? 'Conectando...' : connected ? 'Arduino Conectado' : 'Sin Conexión'}
            </span>
            {connected && (
              <span className="ml-auto w-2 h-2 rounded-full bg-green-400 pulse-dot" />
            )}
          </div>
          {portInfo && (
            <p className="text-slate-500 text-xs mb-2">
              USB {portInfo.usbVendorId ? `${portInfo.usbVendorId}:${portInfo.usbProductId}` : 'Serial'}
            </p>
          )}
          <button
            onClick={connected ? disconnect : connect}
            disabled={connecting}
            className={`w-full text-xs py-1.5 rounded-lg font-semibold transition-all duration-200 ${
              connected
                ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30'
                : 'bg-green-500 text-white hover:bg-green-400 shadow-md'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {connecting ? 'Conectando...' : connected ? 'Desconectar' : 'Conectar Arduino'}
          </button>
        </div>
      </div>
    </aside>
  )
}
