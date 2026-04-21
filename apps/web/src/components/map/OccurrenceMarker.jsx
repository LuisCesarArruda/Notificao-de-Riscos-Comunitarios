import { Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import OccurrencePopup from './OccurrencePopup'

function makeIcon(color) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0C6.27 0 0 6.27 0 14c0 9.625 14 22 14 22S28 23.625 28 14C28 6.27 21.73 0 14 0z"
        fill="${color}" stroke="#fff" stroke-width="2"/>
      <circle cx="14" cy="14" r="6" fill="#fff" fill-opacity="0.9"/>
    </svg>`
  return L.divIcon({
    className: '',
    html: svg,
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -36],
  })
}

export default function OccurrenceMarker({ occurrence }) {
  const icon = makeIcon(occurrence.categoryColor || '#ef4444')

  return (
    <Marker
      position={[occurrence.lat, occurrence.lng]}
      icon={icon}
    >
      <Popup minWidth={240} maxWidth={300}>
        <OccurrencePopup occurrence={occurrence} />
      </Popup>
    </Marker>
  )
}
