import { useEffect, useRef, type RefObject } from "react"
import Frame, { type WorldScene } from "./Frame";
import { movement, pointerMove, registerAcquireLock, registerKeyHandler } from "./Camera";

function isPropLoaded<T>(p: RefObject<T | null>): p is RefObject<T> {
    return p.current !== null;
}

function resizeCanvas(canvas: RefObject<HTMLCanvasElement>) {
const dpr = window.devicePixelRatio || 1;

canvas.current.width = window.innerWidth * dpr;
canvas.current.height = window.innerHeight * dpr;

canvas.current.style.width = `${window.innerWidth}px`;
canvas.current.style.height = `${window.innerHeight}px`;
}

export const TraceCanvas = ({ scene }: { scene: WorldScene }) => {
    const frameRef = useRef<number | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ctxRef = useRef<CanvasRenderingContext2D>(null);

    useEffect(() => {
        if (isPropLoaded(canvasRef)) {
            if (!scene) {
                throw new Error("missing world")
            }

            window.addEventListener("resize", (e) => {
                resizeCanvas(canvasRef);
            });
            resizeCanvas(canvasRef);

            ctxRef.current = canvasRef.current.getContext("2d");
            pointerMove(scene, canvasRef);
            registerAcquireLock(canvasRef);
            registerKeyHandler(() => {
                //showMenu("mapEditor")
            })
            frameRef.current = requestAnimationFrame(renderLoop)         
        }
        return () => {
            if (frameRef.current) cancelAnimationFrame(frameRef.current)

        };
    }, [canvasRef, scene]);

    const renderLoop = (ts: number) => {
        if (isPropLoaded(canvasRef)) {
            movement(scene);

            ctxRef.current?.clearRect(
                0,
                0,
                ctxRef.current.canvas.width,
                ctxRef.current.canvas.height
            )

            Frame(
                scene,
                ctxRef.current!,
                ts
            );
        }
        frameRef.current = requestAnimationFrame(renderLoop)
    }

    return <canvas ref={canvasRef} />
}

function showMenu(arg0: string) {
    throw new Error("Function not implemented.");
}
