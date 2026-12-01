import { useRef, useState } from 'react'
//import './App.css'
import { TraceCanvas } from './Canvas'
import { MapTiles } from './Frame'
import { MapEditor } from './MapEditor';

function App() {

  const [scene, setScene] = useState({
    mapHeight: 7,
    mapWidth: 7,
    map: [
      MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall, MapTiles.Void, MapTiles.Void, MapTiles.Void,
      MapTiles.Void, MapTiles.Wall, MapTiles.Wall, MapTiles.Void, MapTiles.Wall, MapTiles.Wall, MapTiles.Void,
      MapTiles.Void, MapTiles.Wall, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall, MapTiles.Void,
      MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall,
      MapTiles.Void, MapTiles.Wall, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall, MapTiles.Void,
      MapTiles.Void, MapTiles.Wall, MapTiles.Wall, MapTiles.Void, MapTiles.Wall, MapTiles.Wall, MapTiles.Void,
      MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall, MapTiles.Void, MapTiles.Void, MapTiles.Void,
    ],
    camera: {
      pos: {
        x: 3,
        y: 3,
      },
    },
    angle: 0,

    fov: 90,
  })

  return (
    <>
      <MapEditor scene={scene} apply={(s) => setScene({
        ...scene,
        ...s
      })} />
      <TraceCanvas scene={scene} />
    </>
  )
}

export default App
