import { IraqiStates } from "@app/enums";

export const cityCoordinates: Map<IraqiStates, LatLng> = new Map();

// Add coordinates for each city using the enum values
cityCoordinates.set(IraqiStates.BAGHDAD, {
  lat: 33.589411411147715,
  lng: 44.14297095844416,
});
cityCoordinates.set(IraqiStates.DUHOK, {
  lat: 37.109913377367214,
  lng: 42.94546122054813,
});
cityCoordinates.set(IraqiStates.ZAKHO, {
  lat: 37.276196395479346,
  lng: 42.63784404425775,
});
cityCoordinates.set(IraqiStates.MOSUL, {
  lat: 36.555939182716365,
  lng: 43.06631082962817,
});
cityCoordinates.set(IraqiStates.ERBIL, {
  lat: 36.43228974480786,
  lng: 43.956203383859055,
});
cityCoordinates.set(IraqiStates.SULAYMANIYAH, {
  lat: 35.79326793535022,
  lng: 45.17568577299027,
});
cityCoordinates.set(IraqiStates.KIRKUK, {
  lat: 35.65948504261612,
  lng: 44.25283423526936,
});
cityCoordinates.set(IraqiStates.TIKRIT, {
  lat: 34.80699485352609,
  lng: 43.71450417159882,
});
cityCoordinates.set(IraqiStates.SAMARRA, {
  lat: 34.32751662315926,
  lng: 43.989162362924255,
});
cityCoordinates.set(IraqiStates.AL_FALLUJAH, {
  lat: 33.25931605540863,
  lng: 43.9452170516042,
});
cityCoordinates.set(IraqiStates.KARBALA, {
  lat: 32.81724236154113,
  lng: 43.85732643191402,
});
cityCoordinates.set(IraqiStates.HILLAH, {
  lat: 32.56760346975805,
  lng: 44.615383052184775,
});
cityCoordinates.set(IraqiStates.KUT, {
  lat: 32.70637793179947,
  lng: 45.834865441315976,
});
cityCoordinates.set(IraqiStates.RAMADI, {
  lat: 33.50700526768489,
  lng: 43.033351863542485,
});
cityCoordinates.set(IraqiStates.NAJAF, {
  lat: 32.252252704000036,
  lng: 44.34072487531379,
});
cityCoordinates.set(IraqiStates.NASIRIYAH, {
  lat: 31.290241962960486,
  lng: 46.428127184845046,
});
cityCoordinates.set(IraqiStates.SAMAWAH, {
  lat: 31.5527483035372,
  lng: 45.164699503273084,
});
cityCoordinates.set(IraqiStates.BASRAH, {
  lat: 30.74415102606846,
  lng: 47.713527559835626,
});
