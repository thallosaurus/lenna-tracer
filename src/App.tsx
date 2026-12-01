import { useRef } from 'react'
//import './App.css'
import { TraceCanvas } from './Canvas'
import { MapTiles } from './Frame'

function App() {
  const scene = useRef({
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
  });

  return (
    <>
      <TraceCanvas scene={scene.current} />
    </>
  )
}

export default App
