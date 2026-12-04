import { useEffect, useRef, type RefObject } from "react"
import { type MapProps } from "./Frame";
import type { KeyDownEvent, KeyUpEvent, WorkerMessage } from "./worker/status";

function isPropLoaded<T>(p: RefObject<T | null>): p is RefObject<T> {
    return p.current !== null;
}

function resizeUICanvas(canvas: HTMLCanvasElement) {
    const dpr = window.devicePixelRatio || 1;

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
}

class CanvasController {
    buffer: SharedArrayBuffer | null = null;
    private worker = new Worker(new URL("./worker/worker.ts", import.meta.url), { type: "module" });
    ctx: CanvasRenderingContext2D
    callbackId: number;

    constructor(map: MapProps, uiCanvas: HTMLCanvasElement) {
        const ctx = uiCanvas.getContext("2d");
        if (ctx !== null) {
            const { width, height } = ctx.canvas;
            this.ctx = ctx;

            this.worker.addEventListener("message", (e) => {
                this.workerMessage(e.data);
            });

            sendWorkerMessage(this.worker, {
                msg: "map",
                payload: map
            })

            this.setCanvasSize(width, height);

            window.addEventListener("resize", (e) => {
                this.setCanvasSize(window.innerWidth, window.innerHeight)
            })

            this.callbackId = requestAnimationFrame(this.renderLoop.bind(this))
        } else throw new Error("failed to get frontend canvas context")
    }

    sendCameraUpdate(movementX: number) {
        sendWorkerMessage(this.worker, { msg: "camera", payload: movementX })
    }

    renderLoop(ts: number) {
        this.requestRender(ts);
        this.callbackId = requestAnimationFrame(this.renderLoop.bind(this));
    }

    private setCanvasSize(width: number, height: number) {
        sendWorkerMessage(this.worker, {
            msg: "resize",
            payload: {
                width,
                height
            }
        });

        resizeUICanvas(this.ctx.canvas)
    }

    requestRender(ts: number) {
        sendWorkerMessage(this.worker, {
            msg: "render",
            payload: {
                ts
            }
        })
    }

    renderFrame() {
        if (this.buffer !== null) {
            const pixels = new Uint8ClampedArray(this.buffer);
            const { width: w, height: h } = this.ctx.canvas;
            const imageData = this.ctx.createImageData(w, h);
            imageData!.data.set(pixels);
            this.ctx.putImageData(imageData, 0, 0)
            //this. = requestAnimationFrame(workerLoop)
        } else throw new Error("buffer is null")
    }

    workerMessage(wmsg: WorkerMessage) {
        //workerRef.current.addEventListener("message", (e) => {

        //console.log("ui", e.data);
        //let { msg } = (e.data as WorkerMessage);

        switch (wmsg.msg) {
            case "frame":
                {
                    this.renderFrame()
                }
                break;

            case "memory":
                {
                    this.buffer = wmsg.payload.sab;
                }
                break;
        }

        //})
    }

    sendKeyEvent(e: KeyDownEvent | KeyUpEvent) {
        sendWorkerMessage(this.worker, e);
    }
}

export const TraceCanvas = ({ scene }: { scene: MapProps }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const controller = useRef<CanvasController>(null);


    useEffect(() => {
        if (isPropLoaded(canvasRef)) {
            resizeUICanvas(canvasRef.current);

            controller.current = new CanvasController(scene, canvasRef.current);
            //controller.current.sendBuffer();

            canvasRef.current.addEventListener("click", async (e) => {
                if (!document.pointerLockElement) {
                    await canvasRef.current.requestPointerLock();
                }
            });

            canvasRef.current.addEventListener("mousemove", (e) => {
                controller.current?.sendCameraUpdate(e.movementX)
            });

            document.addEventListener("keydown", (e) => {
                controller.current?.sendKeyEvent({
                    msg: "keydown",
                    payload: e.key
                })
            });
            document.addEventListener("keyup", (e) => {
                controller.current?.sendKeyEvent({
                    msg: "keyup",
                    payload: e.key
                })
            });
        }
    }, [canvasRef]);

    return <canvas ref={canvasRef} />
}

function sendWorkerMessage(w: Worker, msg: WorkerMessage) {
    w.postMessage(msg);
}