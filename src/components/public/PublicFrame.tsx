import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  GAME_HASH,
  HOME_HASH,
  PERSONNAGES_HASH,
  REPERES_HASH,
  SITUATIONS_HASH,
  isEleaContext,
  type AppRoute,
} from "../../utils/appRoute";
import { PUBLIC_BRAND } from "../../utils/publicIdentity";

const spaces = [
  { label: "Jouer", href: GAME_HASH, section: "game" },
  { label: "Personnages", href: PERSONNAGES_HASH, section: "personnages" },
  { label: "Situations", href: SITUATIONS_HASH, section: "situations" },
  { label: "Repères", href: REPERES_HASH, section: "reperes" },
  { label: "Préparer une séance (mode enseignant·e·s)", href: "#/preparer", section: "teacher" },
] as const;

function activeSection(route: AppRoute): string {
  if (route.kind === "game") return "game";
  if (route.kind === "teacher-configurator") return "teacher";
  if (route.kind === "explorer-characters" || route.kind === "character-biography" || route.kind === "characters-words" || route.kind === "character-quiz") return "personnages";
  if (route.kind === "situations" || route.kind === "situations-focal" || route.kind === "situation-detail" || route.kind === "situation-quiz") return "situations";
  if (route.kind === "reperes" || route.kind === "repere-detail") return "reperes";
  if (route.kind === "home") return "home";
  return "";
}

type PublicFrameProps = {
  route: AppRoute;
  routeKey: string;
  children: ReactNode;
};

export default function PublicFrame({ route, routeKey, children }: PublicFrameProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const current = activeSection(route);
  const eleaPresentation = isEleaContext();
  const studentSession = route.kind === "game" && route.sessionCode !== undefined;

  useEffect(() => setMenuOpen(false), [routeKey]);
  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const links = (mobile: boolean) => (
    <ul className={mobile ? "public-nav__mobile-list" : "public-nav__desktop-list"}>
      {spaces.map((space) => (
        <li key={space.section} className={space.section === "teacher" ? "public-nav__teacher" : undefined}>
          <a
            href={space.href}
            title={space.section === "teacher" ? "Espace enseignant·e·s : choisir les situations et les personnages, puis partager la séance" : undefined}
            aria-current={current === space.section ? "page" : undefined}
            onClick={mobile ? () => setMenuOpen(false) : undefined}
          >
            {space.label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="public-shell">
      <a className="skip-link" href="#main-content">Aller au contenu principal</a>
      <header className="public-header">
        <div className="public-header__inner">
          {eleaPresentation || studentSession
            ? <span className="public-brand">{PUBLIC_BRAND}</span>
            : <a className="public-brand" href={HOME_HASH} aria-current={current === "home" ? "page" : undefined}>{PUBLIC_BRAND}</a>}
          {!eleaPresentation && !studentSession && <nav className="public-nav" aria-label="Navigation principale">
            {links(false)}
            <button
              ref={menuButton}
              className="public-nav__toggle"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="public-mobile-menu"
              aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span aria-hidden="true">☰</span>
            </button>
            <div id="public-mobile-menu" className="public-nav__mobile" hidden={!menuOpen}>
              {links(true)}
            </div>
          </nav>}
        </div>
      </header>
      <div id="main-content" className="public-content" tabIndex={-1}>{children}</div>
      <footer className={`public-footer${eleaPresentation || studentSession ? " public-footer--elea" : ""}`}>
        {eleaPresentation || studentSession ? (
          <span>{PUBLIC_BRAND} — Pascal Busac · Code GPL-3.0-or-later · Contenus CC BY 4.0</span>
        ) : (
          <div className="public-footer__inner">
            <p><a href="https://forge.apps.education.fr/busacpascal/la-marche-des-privileges">{PUBLIC_BRAND}</a> — Pascal Busac</p>
            <p>
              Code <a rel="license" href="https://www.gnu.org/licenses/gpl-3.0.html">GPL-3.0-or-later</a>
              {" · "}
              Contenus <a rel="license" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
            </p>
          </div>
        )}
        {route.kind === "home" && !eleaPresentation && (
          <p className="public-footer__ai">
            <img src={`${import.meta.env.BASE_URL}eu-ai-basic-black.png`} alt="Icône européenne indiquant l’utilisation de l’IA" />
            <span>
              IA utilisée pour certains contenus et comme assistance à la conception. Validation humaine.{" "}
              <a href="https://forge.apps.education.fr/busacpascal/la-marche-des-privileges/-/blob/main/NOTICE-AI.md">En savoir plus</a>
            </span>
          </p>
        )}
      </footer>
    </div>
  );
}
