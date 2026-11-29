import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

export default function StudentSessionQr({ link }: { readonly link: string }) {
  const [result, setResult] = useState<{ link: string; png: string } | null>(null);
  const [failedLink, setFailedLink] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const png = result?.link === link ? result.png : "";
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(link, {
      errorCorrectionLevel: "M", margin: 4, scale: 12,
      color: { dark: "#000000", light: "#ffffff" },
    }).then((data) => {
      if (active) setResult({ link, png: data });
    }).catch(() => {
      if (active) setFailedLink(link);
    });
    return () => { active = false; };
  }, [link]);

  return <section aria-labelledby="student-qr-heading" className="mt-5 rounded-xl border border-teal-300 bg-white p-4 sm:p-5">
    <h4 id="student-qr-heading" className="text-lg font-bold text-slate-950">QR code élève</h4>
    <p className="mt-1 text-sm text-slate-700">Les élèves peuvent scanner ce code pour ouvrir votre séance. Vous pouvez aussi le projeter ou le télécharger.</p>
    {png ? <div className="mt-4 flex flex-wrap items-center gap-5">
      <img src={png} alt="QR code du lien élève de cette séance" className="h-auto w-56 max-w-full" />
      <div className="flex flex-col gap-3">
        <button ref={trigger} type="button" onClick={() => dialog.current?.showModal()} className="min-h-12 rounded-lg bg-blue-700 px-5 py-3 font-bold text-white">Projeter le QR code</button>
        <a href={png} download="marche-des-privileges-seance.png" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-blue-700 px-4 py-2 font-bold text-blue-900">Télécharger le QR code (PNG)</a>
      </div>
    </div> : <p role="status" className="mt-3 text-sm text-slate-700">{failedLink === link ? "Le QR code n’a pas pu être généré. Utilisez le lien élève ci-dessus." : "Génération du QR code…"}</p>}
    <dialog ref={dialog} onClose={() => trigger.current?.focus()} aria-labelledby="qr-projection-title"
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-auto bg-white p-4 text-slate-950 backdrop:bg-slate-950/80 sm:p-6">
      <div className="flex min-h-full flex-col items-center justify-center gap-3">
        <button type="button" autoFocus onClick={() => dialog.current?.close()} className="self-end rounded-lg border border-slate-400 px-4 py-2 font-bold">Fermer la projection (Échap)</button>
        <h2 id="qr-projection-title" className="text-center text-2xl font-black sm:text-4xl">La marche des privilèges</h2>
        <p className="text-center text-lg">Scannez ce QR code pour rejoindre la séance.</p>
        {png && <img src={png} alt="QR code à scanner pour rejoindre la séance" className="h-auto w-[min(85vw,58vh)] max-w-full" />}
        <p className="text-center text-sm text-slate-600">Aucun compte nécessaire.</p>
      </div>
    </dialog>
  </section>;
}
