import { useEffect, useRef, type RefObject } from "react"
import { type WorldScene, Frame } from "./Frame";

function isCanvasLoaded(canvas: RefObject<HTMLCanvasElement | null>): canvas is RefObject<HTMLCanvasElement> {
    return canvas.current !== null
}

export const TraceCanvas = ({ world }: { world: WorldScene }) => {
    const frameRef = useRef<number | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ctxRef = useRef<CanvasRenderingContext2D>(null);
    const worldScene = useRef<WorldScene>(world ?? null);

    const lastPointer = useRef(0);

    useEffect(() => {
        if (worldScene.current === null) {
            throw new Error("missing scene context")
        }
        if (isCanvasLoaded(canvasRef)) {
            ctxRef.current = canvasRef.current.getContext("2d");
        }
        frameRef.current = requestAnimationFrame(renderLoop)
        //console.log(ctxRef);

        /*         setInterval(() => {
                    worldScene.current.camera.angle = (0.005 + worldScene.current.camera.angle) % 1.0
                    //console.log(worldScene.current.camera.angle)
                }, 250); */

        document.addEventListener("keydown", inputHandlerPress);
    }, [])

    const inputHandlerPress = (e: KeyboardEvent) => {
        switch (e.key) {
            case "w":
                console.log("w pressed");
                worldScene.current.camera.pos.y += 0.05;
                break;
            case "s":
                console.log("s pressed");
                worldScene.current.camera.pos.y -= 0.05;
                break;

            case "a":
                console.log("a pressed");
                worldScene.current.camera.pos.x -= 0.05;
                break;

            case "d":
                console.log("d pressed");
                worldScene.current.camera.pos.x += 0.05;
                break;
        }
    }

    const renderLoop = (ts: number) => {
        if (isCanvasLoaded(canvasRef)) {
            ctxRef.current?.clearRect(
                0,
                0,
                ctxRef.current.canvas.width,
                ctxRef.current.canvas.height
            )

            Frame(
                worldScene.current,
                ctxRef.current!,
                ts
            );
        }
        frameRef.current = requestAnimationFrame(renderLoop)
    }

    return <canvas ref={canvasRef} width="640" height="480" onPointerMove={(e) => {
        lastPointer.current = e.clientX;

        worldScene.current.camera.angle = (ctxRef.current?.canvas.width! / 8 / (lastPointer.current)) % 1.0
        console.log(lastPointer);
    }} />
}