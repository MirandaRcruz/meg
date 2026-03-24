import { useApp } from '../context/AppContext'
import { RiAlertFill, RiInformationFill, RiCheckboxCircleFill, RiCloseFill } from 'react-icons/ri'

const icons = {
  warning: <RiAlertFill className="text-amber-400 text-base flex-shrink-0" />,
  danger: <RiAlertFill className="text-red-400 text-base flex-shrink-0" />,
  info: <RiInformationFill className="text-sky-400 text-base flex-shrink-0" />,
  success: <RiCheckboxCircleFill className="text-green-400 text-base flex-shrink-0" />,
}

const styles = {
  warning: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
  danger: 'bg-red-500/10 border-red-500/30 text-red-300',
  info: 'bg-sky-500/10 border-sky-500/30 text-sky-300',
  success: 'bg-green-500/10 border-green-500/30 text-green-300',
}

export default function AlertBanner() {
  const { alerts, dismissAlert } = useApp()
  if (!alerts.length) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
      {alerts.map(a => (
        <div key={a.id} className={`flex items-start gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium shadow-xl ${styles[a.type]}`}>
          {icons[a.type]}
          <span className="flex-1">{a.msg}</span>
          <button onClick={() => dismissAlert(a.id)} className="opacity-60 hover:opacity-100 transition-opacity">
            <RiCloseFill className="text-sm" />
          </button>
        </div>
      ))}
    </div>
  )
}
