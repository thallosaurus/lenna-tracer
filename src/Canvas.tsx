import { useEffect, useRef, type RefObject } from "react"
import { type MapProps } from "./Frame";
import { movement, pointerMove, registerAcquireLock, registerKeyHandler } from "./Camera";
import type { WorkerMessage } from "./worker/status";

function isPropLoaded<T>(p: RefObject<T | null>): p is RefObject<T> {
    return p.current !== null;
}

function resizeUICanvas(canvas: RefObject<HTMLCanvasElement>) {
    const dpr = window.devicePixelRatio || 1;

    canvas.current.width = window.innerWidth * dpr;
    canvas.current.height = window.innerHeight * dpr;

    canvas.current.style.width = `${window.innerWidth}px`;
    canvas.current.style.height = `${window.innerHeight}px`;
}

class CanvasController {
    buffer: SharedArrayBuffer | null = null;
    worker = new Worker(new URL("./worker/worker.ts", import.meta.url), { type: "module" });
    ctx: CanvasRenderingContext2D
    callbackId: number = 0;

    constructor(map: MapProps, uiCanvas: HTMLCanvasElement) {
        const ctx = uiCanvas.getContext("2d");
        if (ctx !== null) {
            this.ctx = ctx;

            this.worker.addEventListener("message", (e) => {
                this.renderFrame(e.data);
            });
/*            sendWorkerMessage(this.worker, {
                msg: "map",
                payload: map
            });*/
            this.callbackId = requestAnimationFrame(this.renderLoop.bind(this))
        } else throw new Error("failed to get frontend canvas context")
    }

    renderLoop(ts: number) {
        this.requestRender(ts);
        requestAnimationFrame(this.renderLoop.bind(this));
    }

    sendBuffer() {
        const { width: w, height: h } = this.ctx.canvas;

        this.buffer = new SharedArrayBuffer(w * h * 4)
        sendWorkerMessage(this.worker, {
            msg: "memory",
            payload: {
                sab: this.buffer,
                width: w,
                height: h,
            }
        })
    }

    requestRender(ts: number) {
        sendWorkerMessage(this.worker, {
            msg: "render",
            payload: {
                ts
            }
        })
    }

    renderFrame(wmsg: WorkerMessage) {
        //workerRef.current.addEventListener("message", (e) => {

        //console.log("ui", e.data);
        //let { msg } = (e.data as WorkerMessage);

        switch (wmsg.msg) {
            case "frame":
                {
                    if (this.buffer !== null) {

                        const pixels = new Uint8ClampedArray(this.buffer);
                        const { width: w, height: h } = this.ctx.canvas;
                        const imageData = this.ctx.createImageData(w, h);
                        imageData!.data.set(pixels);
                        this.ctx.putImageData(imageData, 0, 0)
                        //this. = requestAnimationFrame(workerLoop)
                    } else throw new Error("buffer is null")
                }
                break;
        }

        //})
    }
}

export const TraceCanvas = ({ scene }: { scene: MapProps }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const controller = useRef<CanvasController>(null);


    useEffect(() => {
        if (isPropLoaded(canvasRef)) {
            resizeUICanvas(canvasRef);

            controller.current = new CanvasController(scene, canvasRef.current);
            controller.current.sendBuffer();
        }
    }, [canvasRef]);

    return <canvas ref={canvasRef} />
}

export const TraceCanvasOld = ({ scene }: { scene: MapProps }) => {
    const frameRef = useRef<number | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ctxRef = useRef<CanvasRenderingContext2D>(null);

    const workerRef = useRef<Worker | null>(null)
    const bufferRef = useRef<SharedArrayBuffer>(null)

    useEffect(() => {
        workerRef.current = new Worker(new URL("./worker/worker.ts", import.meta.url), { type: "module" });
        const view = {
            camera: {
                pos: {
                    x: 3,
                    y: 3,
                },
            },
            angle: 0,

            fov: 90,
        }

        const workerLoop = (ts: number) => {
            movement({
                ...scene,
                ...view
            });
            if (isPropLoaded(workerRef)) {
                sendWorkerMessage(workerRef.current, {
                    msg: "render",
                    payload: {
                        ts
                    }
                })
            }
        }

        if (isPropLoaded(canvasRef)) {
            if (!scene) {
                throw new Error("missing world")
            }
            ctxRef.current = canvasRef.current.getContext("2d");
            resizeUICanvas(canvasRef);
            const { width: w, height: h } = canvasRef.current;

            bufferRef.current = new SharedArrayBuffer(w * h * 4);
            const pixels = new Uint8ClampedArray(bufferRef.current);
            workerRef.current.addEventListener("message", (e) => {

                //console.log("ui", e.data);
                let { msg } = (e.data as WorkerMessage);

                switch (msg) {
                    case "frame":
                        {
                            if (isPropLoaded(ctxRef)) {
                                const imageData = ctxRef.current.createImageData(canvasRef.current.width, canvasRef.current.height);
                                imageData!.data.set(pixels);
                                ctxRef.current.putImageData(imageData, 0, 0)
                            }
                            frameRef.current = requestAnimationFrame(workerLoop)
                        }
                        break;
                }

            })
            sendWorkerMessage(workerRef.current, {
                msg: "memory",
                payload: {
                    sab: bufferRef.current,
                    width: canvasRef.current.width,
                    height: canvasRef.current.height,
                }
            })

            sendWorkerMessage(workerRef.current, {
                msg: "map",
                payload: {
                    map: scene
                }
            })

            window.addEventListener("resize", (e) => {
                resizeUICanvas(canvasRef);
                if (workerRef.current) {
                    sendWorkerMessage(workerRef.current, {
                        msg: "resize",
                        payload: {
                            width: canvasRef.current.width,
                            height: canvasRef.current.height,
                        }
                    })
                }
            });


            pointerMove(view, canvasRef);
            registerAcquireLock(canvasRef);
            registerKeyHandler(() => {
                //showMenu("mapEditor")
            })
            frameRef.current = requestAnimationFrame(workerLoop)
        }
        return () => {
            if (frameRef.current) cancelAnimationFrame(frameRef.current)

        };
    }, [canvasRef, scene]);

    return <canvas ref={canvasRef} />
}

function sendWorkerMessage(w: Worker, msg: WorkerMessage) {
    w.postMessage(msg);
}