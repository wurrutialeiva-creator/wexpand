/**
 * Detecta bots de vista previa de enlaces / crawlers por User-Agent.
 * Si coincide, la página NO llama a incrementar_vista, para que la vista
 * previa del chat no consuma las vistas del cliente.
 */
const BOT_PATTERNS = [
  /whatsapp/i,
  /facebookexternalhit/i,
  /facebookcatalog/i,
  /meta-externalagent/i,
  /twitterbot/i,
  /telegrambot/i,
  /slackbot/i,
  /slack-imgproxy/i,
  /discordbot/i,
  /linkedinbot/i,
  /skypeuripreview/i,
  /viber/i,
  /snapchat/i,
  /pinterest/i,
  /redditbot/i,
  /applebot/i,
  /googlebot/i,
  /google-inspectiontool/i,
  /bingbot/i,
  /yandex/i,
  /duckduckbot/i,
  /embedly/i,
  /vkshare/i,
  /\bbot\b|crawler|spider|preview/i,
  /headlesschrome/i,
  /curl\/|wget\/|python-requests|node-fetch|axios\//i,
];

export function esBotDeVistaPrevia(userAgent: string | null | undefined): boolean {
  // Sin User-Agent: tratamos como bot (los navegadores reales siempre lo envían).
  if (!userAgent || userAgent.trim().length < 10) return true;
  return BOT_PATTERNS.some((re) => re.test(userAgent));
}
