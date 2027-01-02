// Unit keyword badges, twist visuals, card impact strips, and weapon keyword formatters.
import { fmtNum } from "../engine.js";
import { escHtml } from "./dom.js";

function hasKw(u, name) {
  const target = name.toLowerCase();
  return (u?.keywords || []).some((k) => String(k).toLowerCase() === target);
}

export function getUnitTypeKeyword(u) {
  if (!u)
    return {
      label: "INFANTRY",
      shortLabel: "INFANTRY",
      cls: "kw-infantry",
      title: "Infantry — foot soldiers",
    };
  if (u.tier === "titan")
    return { label: "TITAN", shortLabel: "TITAN", cls: "kw-titan", title: "Titanic colossal war engine" };
  if (hasKw(u, "Primarch"))
    return {
      label: "PRIMARCH",
      shortLabel: "PRIMARCH",
      cls: "kw-primarch",
      title: "Primarch — demigod commander",
    };
  if (hasKw(u, "Vehicle"))
    return {
      label: "VEHICLE",
      shortLabel: "VEHICLE",
      cls: "kw-vehicle",
      title: "Vehicle — armored war machine (vulnerable to Anti-Big)",
    };
  if (hasKw(u, "Monster"))
    return {
      label: "MONSTER",
      shortLabel: "MONSTER",
      cls: "kw-monster",
      title: "Monster — towering beast/daemon (vulnerable to Anti-Big)",
    };
  if (hasKw(u, "Mounted"))
    return {
      label: "MOUNTED",
      shortLabel: "MOUNTED",
      cls: "kw-mounted",
      title: "Mounted — fast cavalry shock unit",
    };
  if (u.tier === "hero" || hasKw(u, "Character"))
    return { label: "HERO", shortLabel: "HERO", cls: "kw-hero", title: "Character — elite hero" };
  return { label: "INFANTRY", shortLabel: "INFANTRY", cls: "kw-infantry", title: "Infantry — foot soldiers" };
}

export function buildUnitBadges(u, engagement = "clash", twist = null, mathMode = false, maxCount = null) {
  if (!u) return [];
  const badges = [getUnitTypeKeyword(u)];
  const activeWeapons =
    engagement === "shootout"
      ? u.ranged || []
      : engagement === "melee"
        ? u.melee || []
        : [...(u.ranged || []), ...(u.melee || [])];

  const has = {
    devWounds: false,
    lethal: false,
    sustained: false,
    antiBig: false,
    torrent: false,
    blast: false,
    twinLinked: false,
    rf: false,
  };
  for (const w of activeWeapons) {
    if (w.antiBig) has.antiBig = true;
    if (w.torrent) has.torrent = true;
    if (w.blast && engagement !== "melee") has.blast = true;
    if (w.rf && engagement !== "melee") has.rf = true;
    for (const kw of w.innate || []) {
      if (kw in has) has[kw] = true;
    }
  }

  const invulnOff = Boolean(
    u.invuln &&
    ((u.invulnRangedOnly && engagement === "melee") ||
      (u.invulnScope === "melee" && engagement === "shootout") ||
      twist?.mods?.noInvuln)
  );
  if (invulnOff) {
    const why =
      u.invulnRangedOnly && engagement === "melee"
        ? "Ranged-only Ion Shield is disabled in Melee Pit!"
        : u.invulnScope === "melee" && engagement === "shootout"
          ? "Melee-only invuln does nothing in a Gunline duel!"
          : "Invulnerable save disabled by Warp Twist!";
    badges.push({
      shortLabel: `⚡ ${u.invuln}++ OFF`,
      label: `${u.invuln}++ SHIELD OFF`,
      cls: "kw-disabled",
      title: why,
    });
  }
  if (engagement === "clash" && !u.ranged?.length) {
    badges.push({
      shortLabel: "🪓 NO GUNS",
      label: "🪓 MELEE ONLY",
      cls: "kw-meleeonly",
      title: "No ranged weapons — must survive Turn 1 fire before reaching melee!",
    });
  }
  if (has.devWounds)
    badges.push({
      shortLabel: "⚡ DEV",
      label: "⚡ DEV WOUNDS",
      cls: "kw-dev",
      title: "Devastating Wounds: Critical wounds of 6 bypass all saves",
    });
  if (has.lethal)
    badges.push({
      shortLabel: "☠ LETHAL",
      label: "☠ LETHAL HITS",
      cls: "kw-lethal",
      title: "Lethal Hits: Critical hits of 6 auto-wound",
    });
  if (has.sustained)
    badges.push({
      shortLabel: "✦ SUST",
      label: "✦ SUSTAINED",
      cls: "kw-sust",
      title: "Sustained Hits: Critical hits of 6 score bonus hits",
    });
  if (has.antiBig)
    badges.push({
      shortLabel: "🎯 ANTI-BIG",
      label: "🎯 ANTI-BIG",
      cls: "kw-anti",
      title: "Anti-Monster/Vehicle: Wounds big targets easily",
    });
  if (has.torrent)
    badges.push({
      shortLabel: "🔥 TORRENT",
      label: "🔥 TORRENT",
      cls: "kw-torrent",
      title: "Torrent: Automatically hits without rolling",
    });
  if (has.blast)
    badges.push({
      shortLabel: "💥 BLAST",
      label: "💥 BLAST",
      cls: "kw-blast",
      title: "Blast: Extra shots against large squads",
    });
  if (has.twinLinked)
    badges.push({
      shortLabel: "⚔ TWIN",
      label: "⚔ TWIN-LINKED",
      cls: "kw-twin",
      title: "Twin-Linked: Re-rolls failed wound rolls",
    });
  if (u.fnp)
    badges.push({
      shortLabel: `✚ ${u.fnp}+++`,
      label: `✚ ${u.fnp}+++ FNP`,
      cls: "kw-fnp",
      title: `Feel No Pain ${u.fnp}+: Ignores unsaved wounds on ${u.fnp}+`,
    });
  if (u.dmgMod === "halve")
    badges.push({
      shortLabel: "🛡 ½ DMG",
      label: "🛡 HALVE DMG",
      cls: "kw-dmgmod",
      title: "Halves incoming damage",
    });
  else if (u.dmgMod === "minus1")
    badges.push({
      shortLabel: "🛡 -1 DMG",
      label: "🛡 -1 DMG",
      cls: "kw-dmgmod",
      title: "Reduces incoming damage by 1",
    });
  if (u.invuln && !invulnOff) {
    badges.push({
      shortLabel: `🛡 ${u.invuln}++`,
      label: `🛡 ${u.invuln}++ INVULN`,
      cls: "kw-invuln",
      title: `${u.invuln}++ Invulnerable Save${u.invulnRangedOnly ? " (ranged only)" : u.invulnScope === "melee" ? " (melee only)" : ""}`,
    });
  }
  if (has.rf)
    badges.push({
      shortLabel: "» RAPID",
      label: "» RAPID FIRE",
      cls: "kw-rf",
      title: "Rapid Fire: Extra shots at close range",
    });

  const limit = Number.isFinite(maxCount) ? maxCount : mathMode ? 4 : 3;
  return badges.slice(0, limit);
}

export function renderUnitBadges(
  el,
  unit,
  engagement,
  twist,
  scenario = null,
  sideKey = "",
  count = 1,
  mathMode = false
) {
  if (!el) return;
  const list = buildUnitBadges(unit, engagement, twist, mathMode);
  if (scenario?.key === "horde" && scenario.swarmSide === sideKey) {
    const waveLabel = scenario.isArmoredColumn ? "COLUMN" : `WAVE ×${fmtNum(count)}`;
    list.push({
      shortLabel: waveLabel,
      label: scenario.isArmoredColumn ? `ARMORED ${waveLabel}` : waveLabel,
      cls: "kw-wave",
      title: scenario.isArmoredColumn
        ? `Armored column of ${fmtNum(count)} heavy war machines`
        : `Horde swarm of ${fmtNum(count)} models`,
    });
  }
  el.innerHTML = list
    .map(
      (b) =>
        `<span class="kw-badge ${b.cls}" title="${escHtml(b.title)}">${escHtml(mathMode ? b.label : b.shortLabel)}</span>`
    )
    .join("");
}

export const TWIST_VISUALS = {
  railgun_day: {
    theme: "railgun",
    icon: "⚡",
    tag: "🚫 ALL INVULNS OFF",
    vsChip: "NO INVULN",
    verb: "PICK ⚡",
    ctaCls: "cta-railgun",
    prompt: "⚡ ALL SHIELDS OFF — PICK WINNER",
    promptCls: "is-railgun",
  },
  warp_shield: {
    theme: "shield",
    icon: "🛡",
    tag: "BOTH GET 4++",
    vsChip: "+4++",
    verb: "PICK 🛡",
    ctaCls: "cta-shoot",
  },
  glass_cannon: {
    theme: "danger",
    icon: "💀",
    tag: "+1 TO ALL WOUNDS",
    vsChip: "+1 WND",
    verb: "PICK 💀",
    ctaCls: "cta-melee",
  },
  devastating_storm: {
    theme: "storm",
    icon: "💥",
    tag: "6s BYPASS SAVES",
    vsChip: "DEV 6s",
    verb: "PICK 💥",
    ctaCls: "cta-melee",
  },
  lethal_surge: {
    theme: "venom",
    icon: "☠",
    tag: "6s AUTO-WOUND",
    vsChip: "LETHAL",
    verb: "PICK ☠",
    ctaCls: "",
  },
  fishing_sixes: {
    theme: "surge",
    icon: "✦",
    tag: "6s BONUS HITS",
    vsChip: "SUST 6s",
    verb: "PICK ✦",
    ctaCls: "cta-shoot",
  },
  rf_ambush: {
    theme: "amber",
    icon: "»",
    tag: "RAPID FIRE T1",
    vsChip: "RF T1",
    verb: "PICK »",
    ctaCls: "",
  },
  take_aim_orders: {
    theme: "shootout",
    icon: "🎯",
    tag: "GUNS · +1 HIT",
    vsChip: '24" +1',
    verb: "PICK 🎯",
    ctaCls: "cta-shoot",
    prompt: "🎯 TAKE AIM — PICK YOUR SHOOTER",
    promptCls: "is-shootout",
  },
  fog_of_war: {
    theme: "fog",
    icon: "🌫",
    tag: "-1 HIT + COVER",
    vsChip: "FOG",
    verb: "PICK 🌫",
    ctaCls: "",
  },
  fortified_cover: {
    theme: "fog",
    icon: "🧱",
    tag: "-1 BS COVER",
    vsChip: "COVER",
    verb: "PICK ⚔",
    ctaCls: "",
  },
};

export function getTwistVisual(twist) {
  const hasRuleTwist = Boolean(twist && Object.keys(twist.mods || {}).length > 0);
  if (!hasRuleTwist) return null;
  return (
    TWIST_VISUALS[twist.id] || {
      theme: "storm",
      icon: "🔥",
      tag: String(twist.shortDesc || "WARP TWIST").toUpperCase(),
      vsChip: "TWIST",
      verb: "PICK ⚡",
      ctaCls: "cta-railgun",
    }
  );
}

export function getCardImpactAlert(unit, engagementId = "clash", twist = null) {
  if (!unit) return null;
  if (twist?.mods?.noInvuln && unit.invuln > 0) {
    return {
      text: `🚫 ${unit.invuln}++ SHATTERED!`,
      cls: "is-shatter",
      title: "Invulnerable save disabled by Warp Twist!",
    };
  }
  if (engagementId === "shootout" && unit.invuln > 0 && unit.invulnScope === "melee") {
    return {
      text: `🚫 ${unit.invuln}++ MELEE ONLY`,
      cls: "is-warn",
      title: "Melee-only invuln is off in a Gunline duel!",
    };
  }
  if (engagementId === "melee" && unit.invuln > 0 && unit.invulnRangedOnly) {
    return {
      text: `🚫 ${unit.invuln}++ SHIELD OFF`,
      cls: "is-warn",
      title: "Ranged-only shield disabled in Melee Pit!",
    };
  }
  if (engagementId === "shootout" && !unit.ranged?.length) {
    return {
      text: "🚫 NO GUNS!",
      cls: "is-warn",
      title: "Zero ranged weapons in a Shootout!",
    };
  }
  if (engagementId === "clash" && !unit.ranged?.length) {
    return {
      text: "🚫 T1 NO GUNS",
      cls: "is-warn",
      title: "No ranged weapons — must survive Turn 1 fire!",
    };
  }
  if (twist?.mods?.grantInvuln > 0 && (!unit.invuln || twist.mods.grantInvuln < unit.invuln)) {
    return {
      text: `🛡 +${twist.mods.grantInvuln}++ GAINED`,
      cls: "is-buff",
      title: `Warp Twist grants a ${twist.mods.grantInvuln}++ invulnerable save!`,
    };
  }
  return null;
}

export function renderCardImpact(el, unit, engagementId, twist) {
  if (!el) return;
  const alert = getCardImpactAlert(unit, engagementId, twist);
  if (!alert) {
    el.className = "card-impact-strip hidden font-display";
    el.textContent = "";
    el.removeAttribute("title");
    return;
  }
  el.className = `card-impact-strip font-display ${alert.cls}`;
  el.textContent = alert.text;
  el.title = alert.title;
}

export function formatWeaponKeywords(w) {
  if (Array.isArray(w.keywordLabels) && w.keywordLabels.length) return [...w.keywordLabels];
  const kw = [];
  if (w.rf > 0) kw.push(`Rapid Fire ${w.rf}`);
  if (w.torrent) kw.push("Torrent");
  if (w.blast) kw.push("Blast");
  if (w.antiBig > 0) kw.push(`Anti-Monster/Vehicle ${w.antiBig}+`);
  const innateMap = {
    lethal: "Lethal Hits",
    sustained: "Sustained Hits 1",
    twinLinked: "Twin-Linked",
    devWounds: "Devastating Wounds",
    dev: "Devastating Wounds",
    twin: "Twin-Linked",
  };
  for (const tag of w.innate || []) kw.push(innateMap[tag] || tag);
  return kw;
}

export function renderDossierWeaponHTML(w, skillLabel) {
  const kws = formatWeaponKeywords(w);
  const atkTxt = `${w.attacks}${w.rf ? ` (+RF${w.rf})` : ""}`;
  const hitTxt = w.torrent ? "Auto" : `${skillLabel} ${w.skill}+`;
  const apTxt = w.ap > 0 ? `AP-${w.ap}` : "AP0";
  return `
    <div class="dossier-weapon">
      <div class="dossier-weapon-name">${escHtml(w.name)}</div>
      <div class="dossier-weapon-stats font-mono-num">A ${atkTxt} · ${hitTxt} · S ${w.s} · ${apTxt} · DMG ${w.dmg}</div>
      ${kws.length ? `<div class="dossier-kw font-mono-num">${kws.join(" · ")}</div>` : ""}
    </div>`;
}
