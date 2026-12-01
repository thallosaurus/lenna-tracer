import { useEffect, useRef, type RefObject } from "react"
import Frame, { type WorldScene } from "./Frame";
import { movement, pointerMove, registerAcquireLock, registerKeyHandler } from "./Camera";

function isCanvasLoaded(canvas: RefObject<HTMLCanvasElement | null>): canvas is RefObject<HTMLCanvasElement> {
    return canvas.current !== null
}

export const TraceCanvas = ({ scene }: { scene: WorldScene }) => {
    const frameRef = useRef<number | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ctxRef = useRef<CanvasRenderingContext2D>(null);
    const worldScene = useRef<WorldScene>(scene ?? null);

    useEffect(() => {
        if (worldScene.current === null) {
            throw new Error("missing scene context")
        }
        if (isCanvasLoaded(canvasRef)) {

            ctxRef.current = canvasRef.current.getContext("2d");
            pointerMove(worldScene.current, canvasRef);
            registerAcquireLock(canvasRef);
            registerKeyHandler()
            frameRef.current = requestAnimationFrame(renderLoop)
            
            
            /*document.addEventListener("keydown", inputHandlerPress);   */         
        }
        return () => {
            if (frameRef.current) cancelAnimationFrame(frameRef.current)
        };
    }, [])

    const renderLoop = (ts: number) => {
        if (isCanvasLoaded(canvasRef)) {
            movement(worldScene.current);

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

    return <canvas ref={canvasRef} width="640" height="480" />
}