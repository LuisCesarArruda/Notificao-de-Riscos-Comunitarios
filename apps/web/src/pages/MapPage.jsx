import { useState, useCallback } from 'react'
import { MapContainer, TileLayer, useMapEvents, Circle } from 'react-leaflet'
import { Plus, Locate } from 'lucide-react'
import Navbar from '../components/layout/Navbar'
import CategoryFilter from '../components/occurrences/CategoryFilter'
import OccurrenceMarker from '../components/map/OccurrenceMarker'
import OccurrenceForm from '../components/occurrences/OccurrenceForm'
import NotificationPanel from '../components/notifications/NotificationPanel'
import { useGeolocation } from '../hooks/useGeolocation'
import { useWebSocket } from '../hooks/useWebSocket'
import { useOccurrences } from '../hooks/useOccurrences'
import styles from './MapPage.module.css'


const DEFAULT_CENTER = [-23.55, -46.63]
const DEFAULT_ZOOM = 14

function ClickHandler({ onMapClick }) {
  useMapEvents({ click: (e) => onMapClick(e.latlng) })
  return null
}

export default function MapPage() {
  const { position } = useGeolocation()
  const [mapRef, setMapRef] = useState(null)
  const [categoryFilter, setCategory] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formPosition, setFormPosition] = useState(null)
  const [showNotifications, setShowNotifications] = useState(false)


  useWebSocket(position)


  const center = position || { lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] }
  const { data: occurrences = [], isLoading } = useOccurrences(center, {
    category: categoryFilter,
  })

  function handleMapClick(latlng) {
    if (!showForm) return
    setFormPosition({ lat: latlng.lat, lng: latlng.lng })
  }

  function openForm() {
    setFormPosition(position || { lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] })
    setShowForm(true)
  }

  function locateMe() {
    if (position && mapRef) {
      mapRef.flyTo([position.lat, position.lng], 15, { duration: 1 })
    }
  }

  return (
    <div className={styles.page}>
      <Navbar onOpenNotifications={() => setShowNotifications(v => !v)} />
      <CategoryFilter selected={categoryFilter} onChange={setCategory} />

      <div className={styles.mapWrapper}>
        <MapContainer
          center={position ? [position.lat, position.lng] : DEFAULT_CENTER}
          zoom={DEFAULT_ZOOM}
          className={styles.map}
          ref={setMapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <ClickHandler onMapClick={handleMapClick} />


          {position && (
            <Circle
              center={[position.lat, position.lng]}
              radius={30}
              pathOptions={{ color: '#2563eb', fillColor: '#2563eb', fillOpacity: .8 }}
            />
          )}


          {position && (
            <Circle
              center={[position.lat, position.lng]}
              radius={2000}
              pathOptions={{ color: '#2563eb', fillColor: '#2563eb', fillOpacity: .04, dashArray: '6 6' }}
            />
          )}


          {occurrences.map(occ => (
            <OccurrenceMarker key={occ.id} occurrence={occ} />
          ))}
        </MapContainer>


        {isLoading && (
          <div className={styles.loadingBar} />
        )}


        <button className={styles.fab} onClick={openForm} aria-label="Nova ocorrência">
          <Plus size={24} />
        </button>


        <button className={styles.locBtn} onClick={locateMe} aria-label="Minha localização">
          <Locate size={18} />
        </button>


        {showForm && (
          <OccurrenceForm
            position={formPosition}
            onClose={() => setShowForm(false)}
          />
        )}


        {showNotifications && (
          <NotificationPanel onClose={() => setShowNotifications(false)} />
        )}
      </div>
    </div>
  )
}
