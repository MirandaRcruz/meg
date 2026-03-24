import { useApp } from '../context/AppContext'
import Gauge from '../components/Gauge'
import {
  RiTempHotFill,
  RiDropFill,
  RiWifiLine,
  RiWifiOffLine,
  RiLoader4Fill,
  RiContrastDropFill,
  RiTimeFill,
  RiPlantFill,
  RiAlertFill,
  RiCheckboxCircleFill,
  RiToggleFill,
  RiToggleLine,
} from 'react-icons/ri'

function StatusBadge() {
  const { connected, connecting, sensorData } = useApp()
  if (connecting) return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30">
      <RiLoader4Fill className="text-amber-400 animate-spin text-sm" />
      <span className="text-amber-300 text-xs font-semibold">Conectando...</span>
    </div>
  )
  if (connected) return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/15 border border-green-500/30">
      <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot" />
      <RiWifiLine className="text-green-400 text-sm" />
      <span className="text-green-300 text-xs font-semibold">En línea</span>
    </div>
  )
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-700/50 border border-slate-700">
      <RiWifiOffLine className="text-slate-500 text-sm" />
      <span className="text-slate-400 text-xs font-semibold">Desconectado</span>
    </div>
  )
}

function SensorCard({ icon: Icon, label, value, unit, min, max, color, gaugeColor }) {
  const inRange = value != null && value >= min && value <= max
  const outOfRange = value != null && !inRange
  return (
    <div className={`bg-slate-900 border rounded-2xl p-5 flex flex-col items-center gap-3 transition-all duration-300 ${outOfRange ? 'border-amber-500/40 card-glow-warning' : 'border-slate-800 card-glow'}`}>
      <div className="flex items-center gap-2 self-start">
        <Icon className={`text-lg ${color}`} />
        <span className="text-slate-300 text-sm font-semibold">{label}</span>
        {outOfRange && <RiAlertFill className="text-amber-400 text-sm ml-auto" />}
        {value != null && inRange && <RiCheckboxCircleFill className="text-green-500 text-sm ml-auto" />}
      </div>
      <Gauge value={value} min={min} max={max} unit={unit} label={`${min}–${max} ${unit}`} color={gaugeColor} />
      <div className="text-xs text-slate-500 flex gap-4">
        <span>Min: {min}{unit}</span>
        <span>Max: {max}{unit}</span>
      </div>
    </div>
  )
}

function IrrigationCard() {
  const { irrigationActive, toggleIrrigation, irrigationMode, setIrrigationMode, config } = useApp()

  return (
    <div className={`bg-slate-900 border rounded-2xl p-5 col-span-full lg:col-span-1 transition-all duration-300 ${irrigationActive ? 'border-sky-500/40' : 'border-slate-800'}`}>
      <div className="flex items-center gap-2 mb-4">
        <RiContrastDropFill className={`text-lg ${irrigationActive ? 'text-sky-400' : 'text-slate-500'}`} />
        <span className="text-slate-300 text-sm font-semibold">Control de Riego</span>
        {irrigationActive && (
          <span className="ml-auto px-2 py-0.5 rounded-full text-xs font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
            ACTIVO
          </span>
        )}
      </div>

      {/* Mode toggle */}
      <div className="flex gap-2 mb-4">
        {['manual', 'auto'].map(m => (
          <button
            key={m}
            onClick={() => setIrrigationMode(m)}
            className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wide transition-all duration-200 ${
              irrigationMode === m
                ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                : 'bg-slate-800 text-slate-500 border border-slate-700 hover:border-slate-600'
            }`}
          >
            {m === 'manual' ? 'Manual' : 'Automático'}
          </button>
        ))}
      </div>

      {irrigationMode === 'manual' ? (
        <button
          onClick={toggleIrrigation}
          className={`w-full py-3 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
            irrigationActive
              ? 'bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30'
              : 'bg-sky-500 text-white hover:bg-sky-400 shadow-lg'
          }`}
        >
          {irrigationActive ? <RiToggleFill className="text-lg" /> : <RiToggleLine className="text-lg" />}
          {irrigationActive ? 'Detener Riego' : 'Iniciar Riego'}
        </button>
      ) : (
        <div className="space-y-2">
          <div className="rounded-xl bg-slate-800/60 border border-slate-700 p-3 text-xs text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Activar si humedad</span>
              <span className="text-sky-400 font-semibold">&lt; {config.irrigation.autoTriggerHumidity}%</span>
            </div>
            <div className="flex justify-between">
              <span>Detener si humedad</span>
              <span className="text-green-400 font-semibold">&ge; {config.irrigation.autoOffHumidity}%</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 text-center">
            {irrigationActive ? 'Riego en curso...' : 'Esperando condiciones...'}
          </p>
        </div>
      )}
    </div>
  )
}

function LastUpdated({ timestamp }) {
  if (!timestamp) return null
  return (
    <div className="flex items-center gap-1.5 text-slate-500 text-xs">
      <RiTimeFill className="text-sm" />
      <span>Última lectura: {timestamp.toLocaleTimeString()}</span>
    </div>
  )
}

export default function Dashboard() {
  const { connected, connect, sensorData, config } = useApp()
  const { temperature, humidity, timestamp } = sensorData
  const s = config.sensor

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Header */}
      <header className="px-8 py-5 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <RiPlantFill className="text-green-400" />
            Dashboard del Invernadero
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">Monitoreo en tiempo real · DHT11</p>
        </div>
        <div className="flex items-center gap-3">
          <LastUpdated timestamp={timestamp} />
          <StatusBadge />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 p-8">
        {!connected ? (
          /* Not connected state */
          <div className="flex flex-col items-center justify-center h-full min-h-80 gap-6">
            <div className="w-20 h-20 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center">
              <RiWifiOffLine className="text-4xl text-slate-600" />
            </div>
            <div className="text-center">
              <p className="text-slate-300 font-semibold text-lg">Arduino no conectado</p>
              <p className="text-slate-500 text-sm mt-1">Conecta tu Arduino para comenzar a monitorear</p>
            </div>
            <button
              onClick={connect}
              className="px-6 py-3 rounded-xl bg-green-500 hover:bg-green-400 text-white font-bold text-sm transition-all duration-200 shadow-lg flex items-center gap-2"
            >
              <RiWifiLine className="text-base" />
              Conectar Arduino
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Temperature */}
            <SensorCard
              icon={RiTempHotFill}
              label="Temperatura"
              value={temperature}
              unit="°C"
              min={s.tempMin}
              max={s.tempMax}
              color="text-amber-400"
              gaugeColor={temperature > s.tempMax ? 'red' : temperature < s.tempMin ? 'sky' : 'amber'}
            />
            {/* Humidity */}
            <SensorCard
              icon={RiDropFill}
              label="Humedad"
              value={humidity}
              unit="%"
              min={s.humidityMin}
              max={s.humidityMax}
              color="text-sky-400"
              gaugeColor={humidity < s.humidityMin ? 'amber' : humidity > s.humidityMax ? 'red' : 'sky'}
            />
            {/* Irrigation */}
            <IrrigationCard />

            {/* Summary stats */}
            <div className="col-span-full grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Temp. Mínima', value: s.tempMin, unit: '°C', icon: RiTempHotFill, color: 'text-sky-400' },
                { label: 'Temp. Máxima', value: s.tempMax, unit: '°C', icon: RiTempHotFill, color: 'text-red-400' },
                { label: 'Hum. Mínima', value: s.humidityMin, unit: '%', icon: RiDropFill, color: 'text-amber-400' },
                { label: 'Hum. Máxima', value: s.humidityMax, unit: '%', icon: RiDropFill, color: 'text-green-400' },
              ].map(({ label, value, unit, icon: Icon, color }) => (
                <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                  <Icon className={`text-xl ${color}`} />
                  <div>
                    <p className="text-slate-500 text-xs">{label}</p>
                    <p className="text-white font-bold text-base">{value}<span className="text-slate-400 text-xs ml-0.5">{unit}</span></p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
