import {appearanceDocument, appearanceSchema, identical, parseAppearance, pelvicAppearanceVersion, skinAppearanceVersion} from './appearance.mjs';
import {isAdultBody} from './adult-body.mjs';
import {adultSettings, restoreAdultSettings} from './adult-settings.mjs';
import {workshopProfile} from './render-profile.mjs';

export const workshopSchema = 'microcosme.workshop';
export const workshopVersion = 1;
export const skinWorkshopVersion = 2;

function validateInactiveBodies(data, selection) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Préférences des bases inactives invalides.');
  }
  for (const [body, settings] of Object.entries(data)) {
    if (!isAdultBody(body) || body === selection.state.body || !settings ||
        typeof settings !== 'object' || Array.isArray(settings)) {
      throw new Error('Préférences de base inactive invalides.');
    }
    const restored = restoreAdultSettings(selection.raw, body, settings);
    if (!identical(adultSettings(restored.state), settings)) {
      throw new Error('Réglages de la base inactive incompatibles.');
    }
  }
}

function validateHistoricalSource(source) {
  const historical = parseAppearance(JSON.stringify(source));
  if (!historical.importedNavel && !historical.importedThorax) {
    throw new Error('Source historique inattendue dans l’archive atelier.');
  }
}

export function workshopDocument(selection, settings, preferences, naturalEyes, historicalSource) {
  const inactiveBodies = Object.fromEntries([...preferences].filter(([body]) => body !== selection.state.body));
  validateInactiveBodies(inactiveBodies, selection);
  if (historicalSource !== undefined) validateHistoricalSource(historicalSource);
  const withSkin = settings.skin !== undefined;
  const renderProfile = workshopProfile(naturalEyes, withSkin);
  return {
    schema: workshopSchema,
    version: withSkin ? skinWorkshopVersion : workshopVersion,
    renderProfile,
    active: appearanceDocument(selection, {...settings, renderProfile}),
    inactiveBodies: structuredClone(inactiveBodies),
    ...(historicalSource !== undefined ? {historicalSource: structuredClone(historicalSource)} : {})
  };
}

export function parseWorkshop(text, {migrateSkin = false} = {}) {
  const data = JSON.parse(text);
  if (data?.schema === appearanceSchema) {
    const restored = parseAppearance(text, {migrateSkin});
    return {...restored, inactiveBodies: {}, legacy: true,
      ambiguousRender: data.version === pelvicAppearanceVersion,
      ...(restored.importedNavel || restored.importedThorax ? {historicalSource: data} : {})};
  }
  if (data?.schema !== workshopSchema || ![workshopVersion, skinWorkshopVersion].includes(data.version)) {
    throw new Error('Format d’archive atelier non pris en charge.');
  }
  const withSkin = data.version === skinWorkshopVersion;
  if (![workshopProfile(true, withSkin), workshopProfile(false, withSkin)].includes(data.renderProfile)) {
    throw new Error('Profil graphique de l’archive atelier inconnu.');
  }
  const fields = ['schema', 'version', 'renderProfile', 'active', 'inactiveBodies'];
  if (fields.some(field => !Object.hasOwn(data, field)) ||
      Object.keys(data).some(field => field !== 'historicalSource' && !fields.includes(field))) {
    throw new Error('Champs de l’archive atelier incompatibles.');
  }
  if (Object.hasOwn(data, 'historicalSource')) {
    validateHistoricalSource(data.historicalSource);
  }
  if (withSkin && data.active?.version !== skinAppearanceVersion) {
    throw new Error('Apparence v23 avec pigmentation requise dans l’archive atelier v2.');
  }
  if (!withSkin && data.active?.version === skinAppearanceVersion) {
    throw new Error('La pigmentation requiert une archive atelier v2.');
  }
  if (withSkin && data.active.renderer !== data.renderProfile) {
    throw new Error('Les profils graphiques de l’apparence et de l’archive atelier diffèrent.');
  }
  const active = parseAppearance(JSON.stringify(data.active), {migrateSkin});
  validateInactiveBodies(data.inactiveBodies, active.selection);
  return {...active, inactiveBodies: data.inactiveBodies, renderProfile: data.renderProfile, historicalSource: data.historicalSource};
}
