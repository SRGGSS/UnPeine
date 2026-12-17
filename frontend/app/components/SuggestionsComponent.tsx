"use client"

import { FormEvent, useEffect, useState } from "react";

const Status = {
    Idle: 0,
    Sending: 1,
    Success: 2,
    Error: 3
};


export default function SuggestionsComoponent() {

    const [showSuggestion, setShowSuggestion] = useState(false)
    const [textoSugerencia, setTextoSugerencia] = useState("")
    const [correoSugerencia, setCorreoSugerencia] = useState("")
    const [textoUrgencia, setTextoUrgencia] = useState("")
    const [status, setStatus] = useState(Status.Idle)

    //Para que se cierre solo
    useEffect(() => {
        if (status !== Status.Success) return

        const timer = setTimeout(() => {
            setStatus(Status.Idle)
            setShowSuggestion(false)
        }, 1700)

        return () => clearTimeout(timer)
    }, [status])
    

    async function sendSuggestion(e: FormEvent<HTMLFormElement>)
    {
        e.preventDefault()  //Para que no se cierre solo (?)

        setStatus(Status.Sending)

        try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/suggest`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                suggestion: textoSugerencia,
                email: correoSugerencia,
                urgencia: textoUrgencia,
              }),
            });
        
            if (!res.ok) throw new Error()

            setTextoSugerencia("")
            setCorreoSugerencia("")
            setStatus(Status.Success)
        } catch { 
            setStatus(Status.Error)
        }
    }

    return (
        <div className="fixed z-40">
        <button
            onClick={() => setShowSuggestion(true)}
            hidden={showSuggestion}
            className="fixed bottom-6 right-6 inline-flex h-7 rounded-full bg-neutral-900 px-3 text-xs font-semibold text-neutral-100 tabular-nums items-center cursor-pointer">
            Feedback
        </button>

        {showSuggestion && 
        (
        <div className="fixed flex inset-0 bg-white/10 backdrop-blur-md" onClick={() => {setShowSuggestion(false); setStatus(Status.Idle);}}>
            <div style={{ backgroundColor: "black", padding: 16, borderRadius: 20 }} className="flex flex-col m-auto w-[calc(100vw-2rem)] md:w-120 space-y-1 text-white"
            onClick={(e) => e.stopPropagation()}> {/*Para que si aprietan dentro no se cierre*/}
                {status === Status.Success ? (
                            <div className="flex flex-col items-center py-10 text-center">
                                <p className="mt-4 text-xl font-semibold">¡Gracias!</p>
                                <p className="mt-1 text-sm text-neutral-400">Hemos recibido tu sugerencia.</p>
                            </div>
                        ) : (
                            <form onSubmit={sendSuggestion} className="flex flex-col space-y-1">
                                <p className="mt-1 text-center text-xl font-semibold">¿Tienes alguna sugerencia?</p>

                                <label className="text-xs font-semibold uppercase tracking-widest text-neutral-400 mt-3">Sugerencia</label>
                                <textarea
                                    id="sugerencia"
                                    placeholder="Me gustaría que..."
                                    className="font-bold rounded-2xl block w-full px-3 py-2.5 text-base md:text-sm bg-neutral-900 resize-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                                    rows={4}
                                    maxLength={300}
                                    value={textoSugerencia}
                                    onChange={(e) => setTextoSugerencia(e.target.value)}
                                    disabled={status === Status.Sending}
                                    autoComplete="off"
                                />

                                <label className="text-xs font-semibold uppercase tracking-widest text-neutral-400 mt-3">Correo (opcional)</label>
                                <input
                                    id="correo"
                                    type="email"
                                    placeholder="correo@ejemplo.com"
                                    className="font-bold rounded-full block w-full px-3 py-2.5 text-base md:text-sm bg-neutral-900"
                                    maxLength={254}
                                    value={correoSugerencia}
                                    onChange={(e) => setCorreoSugerencia(e.target.value)}
                                    disabled={status === Status.Sending}
                                    autoComplete="email"
                                />

                                {/*Honeypot*/}
                                <input 
                                    id="Urgencia"
                                    type="text"
                                    placeholder="Urgencia"
                                    className="absolute mt-1000 opacity-0"
                                    maxLength={30}
                                    tabIndex={-1}
                                    aria-hidden={true}
                                    value={textoUrgencia}
                                    onChange={(e) => setTextoUrgencia(e.target.value)}
                                    disabled={status === Status.Sending}
                                    autoComplete="off"
                                />

                                <div className="flex items-center gap-3 mt-4">
                                    {status === Status.Error && (
                                        <p className="text-sm text-red-400">
                                            No se ha podido enviar. Inténtalo de nuevo.
                                        </p>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={status === Status.Sending || textoSugerencia.trim().length<1}
                                        className="rounded-full ml-auto bg-white px-4 py-2 text-sm font-semibold text-black disabled:opacity-50 transition-opacity duration-200 mt-4 cursor-pointer">
                                        {status === Status.Sending ? "Enviando..." : status === Status.Error ? "Reintentar" : "Enviar"}
                                    </button>
                                </div>
                            </form>
                        )}
            </div>
        </div>
        )}
        </div>
    );

}