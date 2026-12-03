import Image from "next/image";
import { useState, useEffect, useMemo, useRef } from "react";
import { usePathname } from "next/navigation";
import { XIcon, MenuIcon, UserRound, LogOutIcon } from "lucide-react";

import ButtonsMenu from "components/ui/buttons-menu";

import {
  runWithTempMobileDelay,
  TEMP_MOBILE_CLICK_DELAY_MS,
} from "components/ui/buttons-menu/menu-parts";
import { useAuth } from "../../auth/auth-context";
import { useMenu } from "hooks/menu-context";
import { useProject } from "hooks/use-project";
import { useModalOpen } from "hooks/use-modal-open";
import { useNavEffects } from "hooks/use-nav-effects";

import logo from "../../assets/imagens/logo_icon.png";

// Itens do menu já oferecidos pela própria tela, ocultos por rota
// (mobile: removidos; desktop: invisíveis para preservar o espaço do nav).
const MENU_KEYS_HIDDEN_BY_ROUTE = {
  "/processes": [
    "register",
    "component",
    "spool",
    "boilermaking",
    "coating",
    "painting",
    "valid",
    "transfer",
  ],
};

// Chaves de links do menu já exibidos na sessão (o header remonta a cada rota):
// só os links NOVOS recebem o efeito; os já exibidos permanecem estáticos.
const revealedNavKeys = new Set();

// Links visíveis da rota anterior (com posição medida): viram "fantasmas" que
// afundam na linha azul quando deixam de ser exibidos no novo header.
let previousVisible = null;
// Título "RASTREIO DE PRODUTOS": só anima a entrada quando NÃO estava visível;
// ao sumir, o fantasma encolhe de volta para a badge (saída inversa).
let titleWasVisible = false;
let titleInfo = null; // { left, top, dx, dy }
// Fantasma em andamento (sobrevive à remontagem do header): { ...info, cover, startedAt }
let activeTitleGhost = null;
const TITLE_EXIT_MS = 1600;
const TITLE_COVER_MS = 2000;
// Barra divisória some ANTES do título começar a sair.
const DIVIDER_OUT_MS = 500;
const ghostLife = (g) =>
  (g.cover ? TITLE_COVER_MS : TITLE_EXIT_MS) + DIVIDER_OUT_MS + 100;
// Há uma badge real (fixa, z-30) cobrindo a posição guardada? Senão usa a tampa.
function hasRealBadge(saved) {
  if (!saved) return false;
  return [...document.querySelectorAll("main h2")].some((h) => {
    if (getComputedStyle(h).position !== "fixed") return false;
    const r = h.getBoundingClientRect();
    return (
      Math.abs(r.left - saved.left) < 40 &&
      Math.abs(r.top - saved.top) < 40 &&
      r.width > 0
    );
  });
}
function readDivider(titleEl) {
  const el = titleEl?.nextElementSibling;
  const r = el?.getBoundingClientRect();
  if (!el || !el.offsetHeight) return null;
  // Usa a altura/centro sem escala (a barra pode estar com scaleY 0 pendente).
  return {
    left: r.left,
    top: r.top + r.height / 2 - el.offsetHeight / 2,
    width: el.offsetWidth,
    height: el.offsetHeight,
  };
}
// Mede título (sem transform) + centro da badge: origem/destino do voo e da saída.
function measureTitle(el) {
  if (!el || el.offsetParent === null) return null;
  const t = el.getBoundingClientRect();
  const badgeEl = document.querySelector("main h2");
  const b = badgeEl?.getBoundingClientRect();
  const hasBadge = Boolean(b && b.width > 0);
  const cx = t.left + t.width / 2;
  const cy = t.top + t.height / 2;
  return {
    left: t.left,
    top: t.top,
    width: t.width,
    height: t.height,
    dx: hasBadge ? Math.round(b.left + b.width / 2 - cx) : 0,
    dy: hasBadge ? Math.round(b.top + b.height / 2 - cy) : 60,
    badge: readBadge(b, badgeEl),
    divider: readDivider(el),
  };
}
function readBadge(rect, el) {
  if (!rect || !rect.width) return null;
  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    text: el?.textContent?.trim() ?? "",
  };
}
const GHOST_MS = 800;
const GHOST_STEP_MS = 110;

function HeaderDivider({ className = "" }) {
  return (
    <div
      className={`shrink-0 border-l-2 border-blue-950/50 w-1 h-7 ${className}`}
      aria-hidden="true"
    />
  );
}

export default function Header() {
  const titleDefault = "Rastreio de produtos";
  const currentRoute = usePathname();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const { clearProject, activeProject } = useProject();
  const hiddenKeys = MENU_KEYS_HIDDEN_BY_ROUTE[currentRoute] ?? [];
  const isHome = currentRoute === "/";
  const showNav = currentRoute !== "/" || Boolean(activeProject?.id);
  const { itens: itensDefault } = useMenu();
  const navEffects = useNavEffects();
  const rendeType = {
    button: "header",
  };

  const itens = useMemo(() => {
    return {
      ...itensDefault,
      defaults: [
        {
          classCss: "justify-center",
          item: [
            {
              name: "Início",
              href: "/",
              target: "",
              key: "inicio",
              text: "Home e menu da aplicação",
              icon: "HomeIcon",
            },
            {
              name: "Processos",
              href: "/processes",
              target: "",
              key: "processos",
              text: "Lista de processos do projeto",
              icon: "LayoutGridIcon",
            },
          ],
        },
        ...itensDefault.defaults,
      ],
    };
  }, [itensDefault]);

  const navItems = useMemo(
    () => itens?.defaults?.flatMap((list) => list?.item ?? []) ?? [],
    [itens],
  );
  // Só itens realmente exibidos entram na cascata (índice contínuo).
  const revealOrder = navItems
    .filter((i) => i?.key !== "site-alvenius" && !hiddenKeys.includes(i?.key))
    .map((i) => i.key);

  // Fantasmas: links da rota anterior que sumiram (saída inversa, direita → esquerda).
  const [ghosts] = useState(() => {
    if (typeof window === "undefined" || !previousVisible || !navEffects) {
      return [];
    }
    const stillVisible = new Set(user && showNav ? revealOrder : []);
    return previousVisible
      .filter((g) => !stillVisible.has(g.key))
      .sort((a, b) => b.left - a.left);
  });
  const [ghostsDone, setGhostsDone] = useState(false);
  const activeGhosts = ghostsDone || !navEffects ? [] : ghosts;
  const ghostTotal = ghosts.length
    ? GHOST_MS + (ghosts.length - 1) * GHOST_STEP_MS + 100
    : 0;

  // Links já exibidos nesta sessão (módulo) no momento do mount: ficam estáticos.
  // Links que saíram (não visíveis nesta rota) deixam de contar como exibidos,
  // para animarem a entrada de novo quando reaparecerem.
  const [seenKeys] = useState(() => {
    if (user && showNav) {
      const visible = new Set(revealOrder);
      [...revealedNavKeys].forEach((k) => {
        if (!visible.has(k)) revealedNavKeys.delete(k);
      });
    }
    return new Set(revealedNavKeys);
  });
  const firstShow = seenKeys.size === 0;
  const newKeys = revealOrder.filter((k) => !seenKeys.has(k));
  const animateNav =
    navEffects && Boolean(user) && showNav && newKeys.length > 0;
  const navBaseDelay = (firstShow ? 800 : 250) + ghostTotal;
  const modalOpen = useModalOpen();
  const [titleSeen] = useState(() => titleWasVisible);
  const [dividerReady, setDividerReady] = useState(false);
  const [titleGhost, setTitleGhost] = useState(() => {
    const g = activeTitleGhost;
    if (!g) return null;
    const life = ghostLife(g);
    return Date.now() - g.startedAt < life ? g : null;
  });
  // Título "sai da badge" em toda montagem do header (cada troca de rota), lg+ sem reduced-motion.
  const titleActive =
    navEffects && Boolean(user) && showNav && !titleSeen && !isHome;
  // Só libera a animação quando não há modal aberta (e nunca a recolhe depois).
  const [released, setReleased] = useState(false);
  const headerRef = useRef(null);
  const navRefs = useRef({});
  // { [key]: { d, h } } — distância do topo do link até a linha azul do header.
  const [navMetrics, setNavMetrics] = useState(null);
  const [navDone, setNavDone] = useState(false);
  const titleRef = useRef(null);
  // null = não medido | "skip" = sem animação | {dx,dy} = viaja da badge
  const [titleAnim, setTitleAnim] = useState(null);
  const [flying, setFlying] = useState(false);

  useEffect(() => {
    if (!ghosts.length || modalOpen) return undefined;
    const timer = setTimeout(() => setGhostsDone(true), ghostTotal);
    return () => clearTimeout(timer);
  }, [ghosts.length, modalOpen, ghostTotal]);

  useEffect(() => {
    // Sem menu (login/Home sem projeto): descarta o registro após criar fantasmas.
    if (!(user && showNav)) previousVisible = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cruzou para <lg (resize): encerra efeitos sem resíduos.
  useEffect(() => {
    if (navEffects) return;
    setNavDone(true);
    newKeys.forEach((k) => revealedNavKeys.add(k));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navEffects]);

  const revealKey = revealOrder.join("|");
  useEffect(() => {
    if (!user || !showNav || (animateNav && !navDone)) return;
    const line = headerRef.current?.getBoundingClientRect().bottom ?? 144;
    previousVisible = revealOrder
      .map((key) => {
        const el = navRefs.current[key];
        const r = el?.getBoundingClientRect();
        if (!r || !r.width) return null;
        return {
          key,
          item: navItems.find((n) => n.key === key),
          left: Math.round(r.left),
          top: Math.round(r.top),
          width: Math.round(r.width),
          height: Math.round(r.height),
          d: Math.round(line - r.top),
        };
      })
      .filter(Boolean);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, showNav, animateNav, navDone, revealKey]);

  useEffect(() => {
    if (!animateNav || navMetrics) return;
    const line = headerRef.current?.getBoundingClientRect().bottom ?? 144;
    const next = {};
    Object.entries(navRefs.current).forEach(([key, el]) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      next[key] = { d: Math.round(line - r.top), h: Math.round(r.height) };
    });
    setNavMetrics(next);
  }, [animateNav, navMetrics]);

  useEffect(() => {
    if (!released || !navMetrics) return undefined;
    const total = navBaseDelay + newKeys.length * 160 + 1400 + 150;
    const timer = setTimeout(() => setNavDone(true), total);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [released, navMetrics]);

  useEffect(() => {
    if (animateNav && !modalOpen) setReleased(true);
  }, [animateNav, modalOpen]);

  useEffect(() => {
    if (!titleActive || modalOpen || titleAnim) return;

    const el = titleRef.current;
    if (!el || el.offsetParent === null) {
      setTitleAnim("skip");
      return;
    }

    const info = measureTitle(el);
    const anim = { dx: info.dx, dy: info.dy };
    titleInfo = info;
    titleWasVisible = true;
    setTitleAnim(anim);
    setFlying(true);
  }, [titleActive, modalOpen, titleAnim]);

  // Título já visível na rota anterior: permanece estático, só guarda a posição.
  useEffect(() => {
    if (!navEffects || !user || !showNav || isHome || !titleSeen) return;
    const el = titleRef.current;
    if (!el || el.offsetParent === null) return;
    const info = measureTitle(el);
    if (info) titleInfo = { ...info, badge: info.badge ?? titleInfo?.badge };
    titleWasVisible = true;
  }, [navEffects, user, showNav, isHome, titleSeen]);

  // Barra só surge depois da entrada do título E dos primeiros links.
  useEffect(() => {
    if (!titleActive || dividerReady || modalOpen) return;
    const titleDone = titleAnim === "skip" || (Boolean(titleAnim) && !flying);
    if (titleDone && (!animateNav || navDone)) setDividerReady(true);
  }, [
    titleActive,
    dividerReady,
    modalOpen,
    titleAnim,
    flying,
    animateNav,
    navDone,
  ]);

  // Atualiza o texto/posição da badge (já estável) para a "tampa" da saída.
  useEffect(() => {
    if (!navEffects || !titleWasVisible || flying) return undefined;
    const timer = setTimeout(() => {
      const info = measureTitle(titleRef.current);
      if (info && titleInfo) {
        titleInfo = { ...info, badge: info.badge ?? titleInfo.badge };
      }
    }, 1300);
    return () => clearTimeout(timer);
  }, [navEffects, flying, currentRoute]);

  // Título deixou de ser exibido: fantasma encolhe de volta à badge e some.
  useEffect(() => {
    if (!titleWasVisible) return;
    if (user && showNav && !isHome) return;
    titleWasVisible = false;
    if (navEffects && titleInfo) {
      // Página de destino sem badge (ex.: login): cria uma "tampa" opaca no lugar
      // da badge para o título entrar por trás dela.
      activeTitleGhost = {
        ...titleInfo,
        cover: hasRealBadge(titleInfo.badge) ? null : titleInfo.badge,
        startedAt: Date.now(),
      };
      setTitleGhost(activeTitleGhost);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, showNav, isHome]);

  useEffect(() => {
    if (!titleGhost || modalOpen) return undefined;
    const life = ghostLife(titleGhost);
    const timer = setTimeout(
      () => {
        if (activeTitleGhost === titleGhost) activeTitleGhost = null;
        setTitleGhost(null);
      },
      Math.max(0, life - (Date.now() - titleGhost.startedAt)),
    );
    return () => clearTimeout(timer);
  }, [titleGhost, modalOpen]);

  useEffect(() => {
    if (!flying) return;
    const timer = setTimeout(() => setFlying(false), 3400);
    return () => clearTimeout(timer);
  }, [flying]);

  useEffect(() => {
    if (!released) return undefined;
    // Marca como exibida só se o header sobreviver ao início da animação
    // (ex.: Home → rota nova logo após fechar a modal reanima no destino).
    const timer = setTimeout(() => {
      newKeys.forEach((k) => revealedNavKeys.add(k));
    }, 600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [released]);

  async function handlerLogout(e) {
    e.preventDefault();
    clearProject();
    await signOut();
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "auto";
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [currentRoute]);

  function handleDrawerClick(e) {
    if (!open || !e.target.closest("a[href], button")) return;

    // TEMP: acompanha o delay de teste do mobile (ver runWithTempMobileDelay)
    setTimeout(() => setOpen(false), TEMP_MOBILE_CLICK_DELAY_MS);
  }

  return (
    <header
      ref={headerRef}
      className={`flex flex-col w-full h-36 shadow-blue-600/50 shadow-md ${flying ? "lg:overflow-visible" : "lg:overflow-hidden"} inset-0 ${open ? "z-50" : "z-10"} relative lg:fixed`}
    >
      <div
        className={`relative z-50 flex flex-row w-full h-full gap-2 sm:gap-4 lg:gap-2 xl:gap-4 2xl:gap-0 px-4 sm:px-6 lg:px-3 xl:px-10 2xl:px-[max(4rem,calc((100%-96rem)/2))]
       ${user ? "justify-between lg:justify-center" : "justify-start"} items-center bg-zinc-300 ${flying ? "lg:overflow-visible" : "lg:overflow-hidden"}`}
      >
        <div className="relative z-[60] flex flex-col min-w-16 flex-1 lg:flex-none shrink-0 h-full justify-center items-start">
          <div className="relative flex flex-row items-center h-11 min-w-0">
            <div className="relative flex w-[64px] h-11 shrink-0 items-center">
              <Image
                src={logo}
                alt="Logo alvenius"
                priority
                className="h-auto w-full max-h-11 object-contain"
              />
              <div className="absolute left-0 top-full mt-0.5 z-[70] pl-4">
                <p className="text-sm leading-none whitespace-nowrap text-stone-400">
                  <small>{process.env.NEXT_PUBLIC_APP_VERSION}</small>
                </p>
              </div>
            </div>
            <h2
              ref={titleRef}
              style={
                titleAnim && titleAnim !== "skip"
                  ? { "--dx": `${titleAnim.dx}px`, "--dy": `${titleAnim.dy}px` }
                  : undefined
              }
              aria-hidden={isHome || !user ? "true" : undefined}
              className={`${titleActive && !titleAnim ? "nav-title-pending" : ""} ${titleAnim && titleAnim !== "skip" && flying ? "nav-title-fly" : ""} ${!user ? "hidden" : isHome ? "max-lg:hidden invisible" : ""} min-w-0 truncate whitespace-nowrap font-semibold text-sm min-[400px]:text-base sm:text-2xl leading-8 py-0 uppercase lg:max-2xl:hidden`}
            >
              {titleDefault}
            </h2>
            <HeaderDivider
              className={`${user ? "hidden 2xl:block" : "hidden"} ml-10 mr-4 ${user && showNav && !isHome ? "" : "invisible"} ${titleActive && !dividerReady ? "nav-divider-pending" : ""} ${titleActive && dividerReady ? "nav-divider-in" : ""}`}
            />
          </div>
        </div>

        {user && (
          <div className="flex flex-row w-fit shrink-0 lg:flex-initial lg:shrink lg:min-w-0 lg:overflow-hidden right-0 items-center justify-end lg:items-center">
            <div className="relative z-[60] flex flex-col items-center justify-end lg:hidden">
              <button
                className={`flex size-11 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 lg:hidden ${open ? "hidden transition-all duration-200" : ""}`}
                onClick={() => setOpen(true)}
                type="button"
                aria-label="Abrir menu"
                aria-expanded={open}
                aria-controls="header-drawer"
              >
                <MenuIcon
                  className="text-blue-950/50"
                  size={32}
                  aria-hidden="true"
                />
              </button>
              <button
                className={`flex size-11 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 lg:hidden ${!open ? "hidden transition-all duration-200" : ""}`}
                onClick={() => setOpen(false)}
                type="button"
                aria-label="Fechar menu"
                aria-expanded={open}
                aria-controls="header-drawer"
              >
                <XIcon
                  className="text-red-400/50"
                  size={32}
                  aria-hidden="true"
                />
              </button>
            </div>
            <div
              id="header-drawer"
              onClick={handleDrawerClick}
              className={`mt-40 lg:mt-0 fixed lg:relative inset-0 z-40 bg-zinc-300/95 text-zinc-900 transform transition-all 
              duration-300 ease-in-out h-[100vh] lg:h-full w-full lg:static lg:translate-x-0 lg:opacity-100 lg:bg-transparent 
              lg:pointer-events-auto overflow-y-auto max-h-dvh min-h-0 lg:max-h-none lg:overflow-hidden pb-44 lg:pb-0 ${
                open
                  ? "translate-x-0 opacity-100"
                  : "translate-x-full opacity-0 pointer-events-none"
              }
            `}
            >
              <nav
                className={`flex flex-col lg:flex-row w-full lg:gap-2 xl:gap-3 gap-2 py-8 lg:py-0 lg:flex-nowrap lg:justify-center justify-end items-center`}
              >
                <div className="order-2 lg:order-1 w-full lg:w-fit lg:min-w-0 flex flex-col lg:flex-row h-full items-center justify-center px-4 lg:pr-0 lg:pl-6 xl:pl-4 2xl:pl-6 2xl:pr-4">
                  <div
                    className={`w-full lg:w-fit flex flex-col lg:flex-row gap-0 lg:gap-3 xl:gap-5 justify-center items-center ${showNav ? "" : "max-lg:hidden lg:invisible lg:pointer-events-none"}`}
                    aria-hidden={showNav ? undefined : "true"}
                    inert={showNav ? undefined : ""}
                  >
                    {navItems.map((i) => {
                      const navIndex = newKeys.indexOf(i.key);
                      const inCascade = animateNav && navIndex >= 0;
                      const metrics = navMetrics?.[i.key];
                      const reveal =
                        inCascade && released && Boolean(metrics) && !navDone;
                      return (
                        <div
                          key={i.key.concat(i.name)}
                          ref={(el) => {
                            navRefs.current[i.key] = el;
                          }}
                          style={
                            reveal
                              ? {
                                  "--nav-i": navIndex,
                                  "--nav-base": `${navBaseDelay}ms`,
                                  "--d": `${metrics.d}px`,
                                  "--h": `${metrics.h}px`,
                                }
                              : undefined
                          }
                          className={`${reveal ? "nav-reveal" : inCascade && !navDone ? "nav-pending" : ""} ${i?.key === "site-alvenius" && "lg:hidden"} 
                                w-full lg:w-fit flex flex-col lg:flex-row justify-center items-center
                                ${hiddenKeys.includes(i?.key) ? "max-lg:hidden lg:invisible lg:pointer-events-none" : ""}
                                `}
                          aria-hidden={
                            hiddenKeys.includes(i?.key) ? "true" : undefined
                          }
                          inert={hiddenKeys.includes(i?.key) ? "" : undefined}
                        >
                          <ButtonsMenu
                            item={i}
                            renderType={rendeType[i.type]}
                          />
                          <div className="lg:hidden order-2 flex flex-col border-2 border-blue-950/50 w-full" />
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="order-1 lg:order-2 w-full lg:w-auto lg:shrink-0 flex flex-row justify-center items-center px-4 py-4 lg:px-0 lg:pr-1 xl:pr-0 gap-4 sm:gap-2 lg:gap-3">
                  <HeaderDivider
                    className={`hidden lg:block ${showNav ? "" : "lg:invisible"}`}
                  />
                  <UserRound
                    className="w-auto shrink-0"
                    size={32}
                    aria-hidden="true"
                  />
                  <p className="block lg:flex min-w-0 lg:flex-col lg:items-start text-lg text-left leading-tight w-full lg:w-16 xl:w-20 lg:shrink-0 lg:whitespace-nowrap lg:text-xs">
                    <span className="inline lg:block max-w-full truncate font-semibold lg:max-2xl:hidden">
                      Bem vindo,
                    </span>{" "}
                    <span
                      title={user?.username}
                      className="inline lg:block truncate lowercase first-letter:uppercase max-w-full"
                    >
                      {user?.username}
                    </span>
                  </p>
                </div>
                <div className="lg:hidden order-1 flex flex-col border-2 border-blue-950/50 w-[calc(100%-2rem)]" />
                <HeaderDivider className="hidden lg:block lg:order-2" />

                <div className="order-3 lg:order-3 w-full flex flex-col lg:w-auto lg:items-end py-4 lg:py-0 lg:pr-2 lg:px-0 px-4">
                  <button
                    className="w-full lg:w-auto m-0 p-0 text-md lg:text-sm text-red-600 font-semibold hover:underline underline-offset-2 hover:text-red-400 justify-center items-center flex flex-row gap-2 lg:border-none border-2 border-blue-950/50 py-2 lg:min-h-11 lg:focus-visible:outline-none lg:focus-visible:ring-2 lg:focus-visible:ring-blue-600"
                    type="button"
                    onClick={(e) => runWithTempMobileDelay(e, handlerLogout)}
                  >
                    <span>
                      <LogOutIcon
                        className="size-8 lg:size-5"
                        aria-hidden="true"
                      />
                    </span>
                    Sair
                  </button>
                </div>
              </nav>
            </div>
          </div>
        )}
      </div>
      {titleGhost?.divider && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: titleGhost.divider.left,
            top: titleGhost.divider.top,
            width: titleGhost.divider.width,
            height: titleGhost.divider.height,
            animationDelay: `-${Math.max(0, Date.now() - titleGhost.startedAt)}ms`,
          }}
          className={`pointer-events-none z-[80] hidden 2xl:block border-l-2 border-blue-950/50 ${modalOpen ? "" : "nav-divider-out"}`}
        />
      )}
      {titleGhost?.cover && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: titleGhost.cover.left,
            top: titleGhost.cover.top,
            width: titleGhost.cover.width,
            height: titleGhost.cover.height,
            animationDelay: `${DIVIDER_OUT_MS - (Date.now() - titleGhost.startedAt)}ms`,
          }}
          className={`pointer-events-none z-[81] hidden 2xl:flex items-center justify-center rounded-lg bg-stone-50 shadow-md shadow-blue-600/50 font-semibold capitalize text-xl ${modalOpen ? "" : "nav-title-cover"}`}
        >
          {titleGhost.cover.text}
        </div>
      )}
      {titleGhost && (
        <span
          aria-hidden="true"
          style={{
            position: "fixed",
            left: titleGhost.left,
            top: titleGhost.top,
            width: titleGhost.width,
            height: titleGhost.height,
            "--dx": `${titleGhost.dx}px`,
            "--dy": `${titleGhost.dy}px`,
            animationDelay: `${DIVIDER_OUT_MS - (Date.now() - titleGhost.startedAt)}ms`,
          }}
          className={`pointer-events-none z-[80] hidden 2xl:block overflow-visible whitespace-nowrap font-semibold sm:text-2xl leading-8 uppercase ${modalOpen ? "" : "nav-title-exit"}`}
        >
          {titleDefault}
        </span>
      )}
      {activeGhosts.length > 0 && (
        <div
          aria-hidden="true"
          inert=""
          className="pointer-events-none absolute inset-0 z-[65] hidden lg:block"
        >
          {activeGhosts.map((g, idx) => (
            <div
              key={g.key}
              className={`absolute flex flex-row items-center justify-center ${modalOpen ? "" : "nav-ghost"}`}
              style={{
                left: g.left,
                top: g.top,
                width: g.width,
                height: g.height,
                "--d": `${g.d}px`,
                "--h": `${g.height}px`,
                "--ghost-i": idx,
              }}
            >
              <ButtonsMenu item={g.item} renderType={rendeType[g.item?.type]} />
            </div>
          ))}
        </div>
      )}
    </header>
  );
}
