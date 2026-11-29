import { useEffect, useRef, useState } from 'react'
import './App.css'
import { TraceCanvas } from './Canvas'
import { MapTiles } from './Frame'

function App() {
  const world = useRef({
    mapHeight: 7,
    mapWidth: 7,
    map: [
      MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall, MapTiles.Void, MapTiles.Void, MapTiles.Void,
      MapTiles.Void, MapTiles.Wall, MapTiles.Wall, MapTiles.Void, MapTiles.Wall, MapTiles.Wall, MapTiles.Void,
      MapTiles.Void, MapTiles.Wall, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall, MapTiles.Void,
      MapTiles.Wall, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall,
      MapTiles.Void, MapTiles.Wall, MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall, MapTiles.Void,
      MapTiles.Void, MapTiles.Wall, MapTiles.Wall, MapTiles.Void, MapTiles.Wall, MapTiles.Wall, MapTiles.Void,
      MapTiles.Void, MapTiles.Void, MapTiles.Void, MapTiles.Wall, MapTiles.Void, MapTiles.Void, MapTiles.Void,
    ],
    camera: {
      pos: {
        x: 3,
        y: 3,
      },

      // rotation 0.0..1.0
      angle: 0.25,

      fov: 65,
    }
  });

  return (
    <>
      <TraceCanvas world={world.current} />
    </>
  )
}

export default App
