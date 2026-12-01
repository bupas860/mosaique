import { illustrations } from "../../assets/illustrations/illustrations";
import AppBackground from "../../components/AppBackground";
import { isEleaContext } from "../../utils/appRoute";
import { PUBLIC_PARCOURS } from "../../utils/publicIdentity";

export default function PublicHomePage() {
  const elea = isEleaContext();
  return <AppBackground as="main" className="home-page public-activity-home">
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero__visual" aria-hidden="true" style={{ backgroundImage: `url("${illustrations.homeHero.active}")` }} />
      <div className="home-hero__shade" aria-hidden="true" />
      <div className="home-hero__content">
        <h1 id="home-title" className="home-hero__title">La marche des privilèges</h1>
        <div className="home-hero__paths" aria-hidden="true" />
        <p className="home-hero__intro">Comprendre pourquoi des personnes confrontées à une même situation ne rencontrent pas toujours les mêmes obstacles.</p>
        {!elea && <p className="home-hero__audience">Une ressource pour les personnels éducatifs et les formateurs. En classe, la simulation s’inscrit dans une séance accompagnée et discutée collectivement.</p>}
        <div className="home-hero__action">
          {!elea && <a className="home-primary-link home-teacher-link" href="#/preparer">Préparer une séance</a>}
          <a className={elea ? "home-primary-link home-game-link" : "home-game-link home-secondary-link"} href="#/jouer">Commencer une partie</a>
        </div>
      </div>
    </section>
    <aside className="home-introduction">
      <div className="home-introduction__inner">
        <p className="font-semibold text-slate-900">Parcours actuel : {PUBLIC_PARCOURS}</p>
        <p className="mt-2 leading-relaxed text-slate-700">Cette version se concentre sur les LGBTI-phobies, les orientations, les identités et expressions de genre, ainsi que leurs intersections avec d’autres rapports sociaux. L’application est conçue pour accueillir d’autres parcours thématiques.</p>
        {!elea && <section aria-labelledby="pedagogical-guide-title" className="mt-6">
          <h2 id="pedagogical-guide-title" className="text-xl font-bold text-slate-900">Guide pédagogique</h2>
          <p className="mt-2 leading-relaxed text-slate-700">L’objectif est de comparer des expériences fictives, de comprendre les discriminations et de réfléchir aux comportements qui favorisent le respect et l’entraide. La simulation n’est pas une note, un classement ou une prédiction des réactions d’une personne réelle.</p>
          <h3 className="mt-4 font-bold text-slate-900">Exemple de séance accompagnée (60 minutes)</h3>
          <ol className="mt-2 list-decimal space-y-2 pl-6 leading-relaxed text-slate-700">
            <li><strong>5 min — Cadrer :</strong> présenter les objectifs et les règles de respect.</li>
            <li><strong>10 min — Découvrir :</strong> lire et s’approprier les fiches des personnages fictifs.</li>
            <li><strong>15 min — Simuler :</strong> proposer les mêmes situations à plusieurs personnages et argumenter les choix.</li>
            <li><strong>20 min — Comparer :</strong> confronter les parcours, discuter les explications et leurs limites.</li>
            <li><strong>10 min — Agir :</strong> identifier des réponses protectrices, des solidarités et les adultes ressources.</li>
          </ol>
          <h3 className="mt-4 font-bold text-slate-900">Questions pour les échanges</h3>
          <ul className="mt-2 list-disc space-y-1 pl-6 leading-relaxed text-slate-700">
            <li>Quels éléments de la situation expliquent les différences de parcours ?</li>
            <li>Quelles autres interprétations seraient possibles ?</li>
            <li>Que pourraient faire un témoin, un adulte ou une institution ?</li>
          </ul>
          <p className="mt-4 leading-relaxed text-slate-700"><strong>Points de vigilance :</strong> adapter les situations à l’âge et au contexte du groupe. Ne demander aucune révélation personnelle et ne pas attribuer les personnages d’après l’identité réelle des élèves. Prévoir une autre modalité de participation si nécessaire.</p>
          <p className="mt-3 leading-relaxed text-slate-700">Les enseignants peuvent adapter ce scénario à leurs objectifs en EMC, en EVARS ou en prévention du harcèlement. Le temps de discussion est essentiel.</p>
          <a className="mt-4 inline-block font-bold text-blue-800 underline" href="#/preparer">Choisir les situations et les personnages de ma séance</a>
        </section>}
        <h2 className="mt-6 text-xl font-bold text-slate-900">Comment se déroule une partie&nbsp;?</h2>
        <p className="mt-3 leading-relaxed text-slate-700">Avant de commencer, lisez la fiche du personnage choisi. Au cours de la simulation, vous formulez des hypothèses sur les obstacles ou les soutiens qu’il pourrait rencontrer. Une interprétation est proposée pour nourrir les échanges, sans note ni classement.</p>
      </div>
    </aside>
  </AppBackground>;
}
