import { createContext, useContext, useRef, useState } from 'react'
//import './App.css'
import { TraceCanvas } from './Canvas'
import { MapTiles, type WorldScene } from './Frame'
import { MapEditor } from './MapEditor';
import { UIProvider } from "./context";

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
    playerOrigin: {
      x: 3,
      y: 3
    }
  })

  return (
    <>
      <UIProvider>
        <MapEditor scene={scene} apply={(s) => setScene({
          ...scene,
          ...s
        })} />
        <TraceCanvas scene={scene} />
      </UIProvider>
    </>
  )
}

export default App
