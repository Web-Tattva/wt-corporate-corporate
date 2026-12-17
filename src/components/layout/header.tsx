import { Button, Container, Icon, SmartLink } from "@/components/primitives";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import type { Site } from "@/lib/schema";
import { mailtoHref, telHref } from "@/lib/site-utils";

import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { SiteLogo } from "./site-logo";

export function Header({ site }: { site: Site }) {
  return (
    <>
      {site.features.topBar ? <TopBar site={site} /> : null}
      <HeaderBar site={site} />
    </>
  );
}

/**
 * Slim band-coloured strip above the header on tablets and up (features.topBar):
 * a trust line on the left, hours, phone and email on the right. Not sticky.
 */
function TopBar({ site }: { site: Site }) {
  const { contact, topBar } = site;
  return (
    <div className="hidden bg-band text-band-muted md:block">
      <Container className="flex h-9 items-center justify-between gap-6 text-xs">
        <p className="flex items-center gap-2 text-band-foreground">
          <Icon name="shield-check" className="size-3.5 text-band-accent" />
          {topBar.message}
        </p>
        <ul className="flex items-center gap-5">
          <li className="hidden items-center gap-1.5 lg:flex">
            <Icon name="clock" className="size-3.5" />
            {topBar.hours}
          </li>
          <li>
            <a href={telHref(contact.phone)} className="flex items-center gap-1.5 hover:text-band-foreground">
              <Icon name="phone" className="size-3.5" />
              {contact.phone}
            </a>
          </li>
          <li>
            <a href={mailtoHref(contact.email)} className="flex items-center gap-1.5 hover:text-band-foreground">
              <Icon name="mail" className="size-3.5" />
              {contact.email}
            </a>
          </li>
        </ul>
      </Container>
    </div>
  );
}

function HeaderBar({ site }: { site: Site }) {
  const { ui, nav } = site;
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 shadow-sm">
      <Container className="flex h-header items-center justify-between gap-4">
        <SiteLogo site={site} homeLabel={ui.home} preload />

        <nav aria-label={ui.menuTitle} className="hidden xl:block">
          <NavLinks links={nav.main} className="flex items-center gap-1" externalLabel={ui.externalLinkSuffix} />
        </nav>

        <div className="flex items-center gap-1">
          {site.features.themeToggle ? <ThemeToggle label={ui.toggleTheme} /> : null}
          <Button asChild className="ml-2 hidden h-10 sm:inline-flex">
            <SmartLink href={nav.cta.href} externalLabel={ui.externalLinkSuffix}>
              {nav.cta.label}
            </SmartLink>
          </Button>
          <MobileMenu
            links={nav.main}
            cta={nav.cta}
            title={ui.menuTitle}
            openLabel={ui.openMenu}
            closeLabel={ui.closeMenu}
            externalLabel={ui.externalLinkSuffix}
            callLabel={ui.callNow}
            telHref={telHref(site.contact.phone)}
          />
        </div>
      </Container>
    </header>
  );
}
