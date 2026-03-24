import { useState } from 'react'
import { useApp } from '../context/AppContext'
import {
  RiSettings3Fill,
  RiCpuFill,
  RiTempHotFill,
  RiDropFill,
  RiContrastDropFill,
  RiSaveFill,
  RiRefreshFill,
  RiCheckboxCircleFill,
} from 'react-icons/ri'

function Section({ icon: Icon, title, children }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-5 pb-4 border-b border-slate-800">
        <Icon className="text-green-400 text-lg" />
        <h2 className="text-white font-bold text-sm">{title}</h2>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

function Field({ label, hint, children }) {
  return (
    <div className="grid grid-cols-2 gap-4 items-start">
      <div>
        <p className="text-slate-200 text-sm font-medium">{label}</p>
        {hint && <p className="text-slate-500 text-xs mt-0.5">{hint}</p>}
      </div>
      <div>{children}</div>
    </div>
  )
}

function Input({ value, onChange, type = 'text', min, max, step }) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(type === 'number' ? parseFloat(e.target.value) : e.target.value)}
      min={min} max={max} step={step}
      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500 transition-colors"
    />
  )
}

function Select({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500 transition-colors"
    >
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}

function Toggle({ value, onChange }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 toggle-track focus:outline-none ${value ? 'bg-green-500' : 'bg-slate-700'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow toggle-thumb ${value ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  )
}

function RangeSlider({ value, onChange, min, max, step = 0.5, unit = '' }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="flex-1"
      />
      <span className="text-green-400 text-sm font-bold w-14 text-right">{value}{unit}</span>
    </div>
  )
}

export default function Configuration() {
  const { config, updateConfig } = useApp()
  const [saved, setSaved] = useState(false)

  const upd = (section, key, val) => {
    updateConfig({ [section]: { ...config[section], [key]: val } })
  }

  const handleSave = () => {
    // Persist to localStorage as a substitute (browser can't write to disk)
    localStorage.setItem('greenhouse_config', JSON.stringify(config))
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const handleReset = () => {
    localStorage.removeItem('greenhouse_config')
    window.location.reload()
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <header className="px-8 py-5 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <RiSettings3Fill className="text-green-400" />
            Configuración
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">Parámetros del sistema y sensores</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 text-sm hover:border-slate-600 transition-all"
          >
            <RiRefreshFill className="text-base" />
            Restablecer
          </button>
          <button
            onClick={handleSave}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
              saved
                ? 'bg-green-500/20 border border-green-500/30 text-green-300'
                : 'bg-green-500 text-white hover:bg-green-400 shadow-lg'
            }`}
          >
            {saved ? <RiCheckboxCircleFill className="text-base" /> : <RiSaveFill className="text-base" />}
            {saved ? 'Guardado' : 'Guardar'}
          </button>
        </div>
      </header>

      <main className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Arduino */}
        <Section icon={RiCpuFill} title="Conexión Arduino">
          <Field label="Velocidad de baudios" hint="Debe coincidir con el sketch">
            <Select
              value={config.arduino.baudRate}
              onChange={v => upd('arduino', 'baudRate', parseInt(v))}
              options={[
                { value: 9600, label: '9600 baud' },
                { value: 19200, label: '19200 baud' },
                { value: 38400, label: '38400 baud' },
                { value: 57600, label: '57600 baud' },
                { value: 115200, label: '115200 baud' },
              ]}
            />
          </Field>
          <Field label="Intervalo de lectura" hint="Milisegundos entre lecturas">
            <RangeSlider
              value={config.arduino.pollInterval}
              onChange={v => upd('arduino', 'pollInterval', v)}
              min={500} max={10000} step={500} unit="ms"
            />
          </Field>
          <Field label="Conectar al iniciar" hint="Auto-conectar al abrir la app">
            <Toggle
              value={config.arduino.autoConnect}
              onChange={v => upd('arduino', 'autoConnect', v)}
            />
          </Field>
        </Section>

        {/* Sensor */}
        <Section icon={RiTempHotFill} title="Sensor DHT11">
          <Field label="Tipo de sensor" hint="Tipo de sensor conectado">
            <Select
              value={config.sensor.type}
              onChange={v => upd('sensor', 'type', v)}
              options={[
                { value: 'DHT11', label: 'DHT11' },
                { value: 'DHT22', label: 'DHT22' },
              ]}
            />
          </Field>
          <Field label="Unidad de temperatura" hint="">
            <Select
              value={config.sensor.tempUnit}
              onChange={v => upd('sensor', 'tempUnit', v)}
              options={[
                { value: 'C', label: 'Celsius (°C)' },
                { value: 'F', label: 'Fahrenheit (°F)' },
              ]}
            />
          </Field>
          <Field label="Alertas fuera de rango" hint="Notificar cuando los valores sean anómalos">
            <Toggle
              value={config.sensor.alertOnOutOfRange}
              onChange={v => upd('sensor', 'alertOnOutOfRange', v)}
            />
          </Field>
        </Section>

        {/* Temperature thresholds */}
        <Section icon={RiTempHotFill} title="Umbrales de Temperatura">
          <Field label="Temperatura mínima" hint="Alerta si baja de este valor">
            <RangeSlider
              value={config.sensor.tempMin}
              onChange={v => upd('sensor', 'tempMin', v)}
              min={0} max={40} step={1} unit="°C"
            />
          </Field>
          <Field label="Temperatura máxima" hint="Alerta si supera este valor">
            <RangeSlider
              value={config.sensor.tempMax}
              onChange={v => upd('sensor', 'tempMax', v)}
              min={0} max={60} step={1} unit="°C"
            />
          </Field>
          <Field label="Humedad mínima" hint="Alerta si baja de este valor">
            <RangeSlider
              value={config.sensor.humidityMin}
              onChange={v => upd('sensor', 'humidityMin', v)}
              min={0} max={100} step={5} unit="%"
            />
          </Field>
          <Field label="Humedad máxima" hint="Alerta si supera este valor">
            <RangeSlider
              value={config.sensor.humidityMax}
              onChange={v => upd('sensor', 'humidityMax', v)}
              min={0} max={100} step={5} unit="%"
            />
          </Field>
        </Section>

        {/* Irrigation */}
        <Section icon={RiContrastDropFill} title="Riego Automático">
          <Field label="Modo predeterminado" hint="Al iniciar la aplicación">
            <Select
              value={config.irrigation.mode}
              onChange={v => upd('irrigation', 'mode', v)}
              options={[
                { value: 'manual', label: 'Manual' },
                { value: 'auto', label: 'Automático' },
              ]}
            />
          </Field>
          <Field label="Activar riego si humedad" hint="Por debajo de este porcentaje">
            <RangeSlider
              value={config.irrigation.autoTriggerHumidity}
              onChange={v => upd('irrigation', 'autoTriggerHumidity', v)}
              min={10} max={90} step={5} unit="%"
            />
          </Field>
          <Field label="Detener riego si humedad" hint="Por encima de este porcentaje">
            <RangeSlider
              value={config.irrigation.autoOffHumidity}
              onChange={v => upd('irrigation', 'autoOffHumidity', v)}
              min={10} max={100} step={5} unit="%"
            />
          </Field>
        </Section>

        {/* Arduino sketch info */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-800">
            <RiCpuFill className="text-green-400 text-lg" />
            <h2 className="text-white font-bold text-sm">Sketch Arduino requerido</h2>
          </div>
          <p className="text-slate-400 text-xs mb-3">Carga este código en tu Arduino para que la app reciba datos del DHT11:</p>
          <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-green-300 overflow-x-auto leading-relaxed">
{`#include <DHT.h>

#define DHTPIN 2
#define DHTTYPE DHT11

DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  delay(2000);
  float h = dht.readHumidity();
  float t = dht.readTemperature();

  if (!isnan(h) && !isnan(t)) {
    Serial.print("T:");
    Serial.print(t);
    Serial.print(",H:");
    Serial.println(h);
  }
}`}
          </pre>
        </div>
      </main>
    </div>
  )
}
