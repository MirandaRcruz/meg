import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'

const AppContext = createContext(null)

const DEFAULT_CONFIG = {
  arduino: { baudRate: 9600, autoConnect: false, pollInterval: 2000 },
  sensor: { type: 'DHT11', tempUnit: 'C', tempMin: 15, tempMax: 35, humidityMin: 40, humidityMax: 85, alertOnOutOfRange: true },
  irrigation: { mode: 'manual', autoTriggerHumidity: 50, autoOffHumidity: 70, scheduleEnabled: false },
  ui: { theme: 'dark', refreshRate: 2000 },
}

export function AppProvider({ children }) {
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const [connected, setConnected] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [portInfo, setPortInfo] = useState(null)
  const [sensorData, setSensorData] = useState({ temperature: null, humidity: null, timestamp: null })
  const [irrigationActive, setIrrigationActive] = useState(false)
  const [irrigationMode, setIrrigationMode] = useState('manual') // 'manual' | 'auto'
  const [alerts, setAlerts] = useState([])
  const [history, setHistory] = useState([])
  const portRef = useRef(null)
  const readerRef = useRef(null)
  const writerRef = useRef(null)
  const bufferRef = useRef('')
  const stateRef = useRef({ config, irrigationMode, irrigationActive })

  useEffect(() => {
    stateRef.current = { config, irrigationMode, irrigationActive }
  }, [config, irrigationMode, irrigationActive])

  // Load config from public/config.json on mount
  useEffect(() => {
    fetch('/config.json')
      .then(r => r.json())
      .then(data => {
        setConfig(data)
        setIrrigationMode(data.irrigation?.mode || 'manual')
      })
      .catch(() => {})
  }, [])

  const addAlert = useCallback((msg, type = 'warning') => {
    const id = Date.now()
    setAlerts(prev => [...prev.slice(-4), { id, msg, type, time: new Date() }])
    setTimeout(() => setAlerts(prev => prev.filter(a => a.id !== id)), 8000)
  }, [])

  const sendCommand = useCallback(async (cmd) => {
    if (writerRef.current) {
      const encoder = new TextEncoder()
      await writerRef.current.write(encoder.encode(cmd + '\n'))
    }
  }, [])

  const parseLine = useCallback((line) => {
    try {
      // Ignorar líneas que no parecen JSON
      if (!line.startsWith('{')) return
      
      const data = JSON.parse(line)
      if (data.error) {
        // Podríamos mostrar una alerta silenciosa o un log, pero ignorémoslo por simplicidad
        return
      }
      
      if (data.temperature !== undefined && data.humidity !== undefined) {
        const temperature = parseFloat(data.temperature)
        const humidity = parseFloat(data.humidity)
        const soilMoisture = data.soilMoisture !== undefined ? parseFloat(data.soilMoisture) : humidity
        const timestamp = new Date()
        
        setSensorData({ temperature, humidity, soilMoisture, timestamp })
        setHistory(prev => {
          const next = [...prev, { temperature, humidity, soilMoisture, timestamp }]
          return next.slice(-60) // keep last 60 readings
        })
        
        const { irrigationMode: currentMode, irrigationActive: currentActive, config: currentConfig } = stateRef.current

        // Auto irrigation logic - ahora usando la Humedad de SUELO
        if (currentMode === 'auto') {
          const cfg = currentConfig.irrigation
          if (soilMoisture < cfg.autoTriggerHumidity && !currentActive) {
            setIrrigationActive(true)
            sendCommand('PUMP_ON')
            addAlert(`Riego automático activado (Humedad suelo: ${Math.round(soilMoisture)}%)`, 'info')
          } else if (soilMoisture >= cfg.autoOffHumidity && currentActive) {
            setIrrigationActive(false)
            sendCommand('PUMP_OFF')
            addAlert(`Riego automático desactivado`, 'info')
          }
        }
        
        // Threshold alerts
        const s = currentConfig.sensor
        if (s.alertOnOutOfRange) {
          if (temperature < s.tempMin) addAlert(`Temperatura baja: ${temperature}°C`, 'warning')
          if (temperature > s.tempMax) addAlert(`Temperatura alta: ${temperature}°C`, 'danger')
          if (humidity < s.humidityMin) addAlert(`Humedad baja: ${humidity}%`, 'warning')
          if (humidity > s.humidityMax) addAlert(`Humedad alta: ${humidity}%`, 'danger')
        }
      }
    } catch (e) {
      // Ignorar líneas malformadas
    }
  }, [addAlert, sendCommand])

  const readLoop = useCallback(async (port) => {
    const decoder = new TextDecoder()
    try {
      while (port.readable) {
        readerRef.current = port.readable.getReader()
        try {
          while (true) {
            const { value, done } = await readerRef.current.read()
            if (done) break
            bufferRef.current += decoder.decode(value)
            const lines = bufferRef.current.split('\n')
            bufferRef.current = lines.pop()
            lines.forEach(l => l.trim() && parseLine(l.trim()))
          }
        } finally {
          readerRef.current.releaseLock()
        }
      }
    } catch (e) {
      if (e.name !== 'AbortError') {
        setConnected(false)
        setPortInfo(null)
        addAlert('Conexión con Arduino perdida', 'danger')
      }
    }
  }, [parseLine, addAlert])

  const connect = useCallback(async () => {
    if (!navigator.serial) {
      addAlert('Web Serial API no soportada en este navegador. Usa Chrome o Edge.', 'danger')
      return
    }
    setConnecting(true)
    try {
      const port = await navigator.serial.requestPort()
      await port.open({ baudRate: config.arduino.baudRate })
      portRef.current = port
      const info = port.getInfo()
      setPortInfo(info)
      setConnected(true)
      addAlert('Arduino conectado exitosamente', 'success')
      
      // Get the writer
      writerRef.current = port.writable.getWriter()
      
      readLoop(port)
    } catch (e) {
      if (e.name !== 'NotFoundError') addAlert(`Error al conectar: ${e.message}`, 'danger')
    } finally {
      setConnecting(false)
    }
  }, [config.arduino.baudRate, readLoop, addAlert])

  const disconnect = useCallback(async () => {
    try {
      if (readerRef.current) await readerRef.current.cancel()
      if (writerRef.current) {
        writerRef.current.releaseLock()
        writerRef.current = null
      }
      if (portRef.current) await portRef.current.close()
    } catch (_) {}
    portRef.current = null
    setConnected(false)
    setPortInfo(null)
    setSensorData({ temperature: null, humidity: null, timestamp: null })
    addAlert('Arduino desconectado', 'info')
  }, [addAlert])

  const dismissAlert = useCallback((id) => {
    setAlerts(prev => prev.filter(a => a.id !== id))
  }, [])

  const toggleIrrigation = useCallback(() => {
    setIrrigationActive(prev => {
      const next = !prev
      sendCommand(next ? 'PUMP_ON' : 'PUMP_OFF')
      return next
    })
  }, [sendCommand])

  const updateConfig = useCallback((updates) => {
    setConfig(prev => ({ ...prev, ...updates }))
  }, [])

  return (
    <AppContext.Provider value={{
      config, updateConfig,
      connected, connecting, connect, disconnect, portInfo,
      sensorData, history,
      irrigationActive, toggleIrrigation,
      irrigationMode, setIrrigationMode,
      alerts, dismissAlert,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
